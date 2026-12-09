# Loreweave — Technical Architecture

**Project:** Loreweave  
**Platform:** Gno.land (Gno `0.9`, Interrealm `cur realm` / `crossing()`)  
**Packages & Realms:**
- `gno.land/p/<user>/loreweave` — Pure reusable knowledge-graph library
- `gno.land/r/<user>/loreweave` — Main stateful Canon realm + `Render()` + public read API
- `gno.land/r/<user>/loreweave_quests` — Live consumer demo realm proving cross-realm composability
- `viewer/index.html` — Optional lightweight static HTML/JS force-graph companion querying `vm/qrender`

---

## 1. Architectural Overview & Package Boundaries

In Gno.land, **pure packages (`gno.land/p/...`) are stateless and cannot import realms (`gno.land/r/...`)**. Only realms can hold persistent global state and import other realms. Loreweave's architecture respects this strictly:

```text
┌─────────────────────────────────────────────────────────────────────────┐
│                     External Consumers & Interfaces                     │
├───────────────────────────┬──────────────────────────┬──────────────────┤
│  gnoweb + Adena (txlink)  │  AI Agents / gnomcp /    │  Other Gno       │
│  Human Users              │  viewer/index.html       │  Realms / Games  │
└─────────────┬─────────────┴────────────┬─────────────┴────────┬─────────┘
              │ Render() + tx calls      │ vm/qrender (/json,   │ import
              │                          │ /context/{id})       │ r/<user>/loreweave
              ▼                          ▼                      ▼
┌─────────────────────────────────────────────────────────────────────────┐
│                gno.land/r/<user>/loreweave  (Main Realm)                │
│  • Holds singleton global *loreweave.Graph state                        │
│  • Crossing write funcs: CreateWorld, CreateEntity, UpdateEntity,       │
│    CreateRelation, VoteEntity, VoteRelation                             │
│  • Public read API: GetWorld, GetEntity, GetRelations, IsCanon, etc.    │
│  • Render(path string): Markdown pages, txlink buttons, /json, /context │
└─────────────────────────────────┬───────────────────────────────────────┘
                                  │ imports pure library
                                  ▼
┌─────────────────────────────────────────────────────────────────────────┐
│                gno.land/p/<user>/loreweave  (Pure Package)              │
│  • Structs: World, Entity, Relation, ContributorStats, Graph            │
│  • AVL-backed Graph store + composite-key indexes (zero persistent maps)│
│  • Quorum + Approval Ratio Canon engine + immutable Canon lock          │
│  • Pure Markdown, ASCII neighborhood tree, JSON, & AI Context builders  │
└─────────────────────────────────▲───────────────────────────────────────┘
                                  │ (Optional: other builders embed their own Graph)
┌─────────────────────────────────┴───────────────────────────────────────┐
│         gno.land/r/<user>/loreweave_quests  (Consumer Demo Realm)       │
│  • Imports gno.land/r/<user>/loreweave directly                         │
│  • CreateQuest / EmbarkQuest enforce loreweave.IsCanon(heroID/placeID)  │
│  • Proves live interrealm composability on testnet                      │
└─────────────────────────────────────────────────────────────────────────┘
```

---

## 2. Standard Gno.land Dependencies

Verify exact versioned paths against your target testnet / local `gnodev` (Gno `0.9` standard library):
- `gno.land/p/nt/avl/v0` (or `gno.land/p/demo/avl` depending on active testnet — verify on Day 1 with `gno test`)
- `gno.land/p/nt/ufmt/v0` (or `gno.land/p/demo/ufmt`) for deterministic string formatting
- `gno.land/p/moul/txlink` for generating Adena wallet transaction links inside `Render()`
- `chain/runtime` (or `std` depending on testnet Gno version) for `PreviousRealm()`, `OriginCaller()`, `CurrentRealm()`, `ChainHeight()`
- `strings`, `strconv`, `time`, `sort` (Gno standard library)

> **Important:** On Day 1 (Phase 1), run `gnodev` and check the active testnet's `std` / `chain/runtime` and `p/nt/avl/v0` import paths before writing package code, and record the verified paths in `docs/memory.md`.

---

## 3. Data Models (`p/<user>/loreweave/types.gno`)

```go
package loreweave

import "time"

const (
    TypeCharacter = "character"
    TypePlace     = "place"
    TypeEvent     = "event"
    TypeItem      = "item"
    TypeConcept   = "concept"
    TypeFaction   = "faction"

    DefaultQuorum      = 3
    DefaultApprovalPct = 66

    MaxNameLen        = 80
    MaxDescLen        = 2000
    MaxTagsPerEntity  = 8
    MaxTagLen         = 24
    MaxRelTypeLen     = 32
    MaxRelDescLen     = 500
)

type World struct {
    ID               string
    Name             string
    Description      string
    Creator          address
    CreatedAt        time.Time
    CanonQuorum      int
    CanonApprovalPct int
    EntityCount      int
    RelationCount    int
    CanonCount       int
}

type Entity struct {
    ID          string
    WorldID     string
    Type        string
    Name        string
    Description string
    Creator     address
    CreatedAt   time.Time
    UpdatedAt   time.Time
    Tags        []string
    Upvotes     int
    Downvotes   int
    Score       int
    IsCanon     bool // Automatically locked/immutable once true
}

type Relation struct {
    ID           string
    WorldID      string
    FromID       string
    ToID         string
    RelationType string
    Description  string
    Creator      address
    CreatedAt    time.Time
    Upvotes      int
    Downvotes    int
    Score        int
    IsCanon      bool // Automatically locked/immutable once true
}

type ContributorStats struct {
    Address         address
    EntitiesCreated int
    RelationsAdded  int
    CanonCount      int
    VotesCast       int
    LoreScore       int
}
```

---

## 4. Storage Design — 100% `avl.Tree` (Zero Persistent Go `map`s)

Native Go `map`s have non-deterministic iteration order and poor scaling characteristics in Gno's persistent realm store. Every collection inside `Graph` uses `*avl.Tree` with deterministic, prefix-scannable composite keys:

| AVL Tree Field | Key Format | Value Type | Purpose / Complexity |
| :--- | :--- | :--- | :--- |
| `worlds` | `worldID` | `*World` | Primary World store — `O(log W)` |
| `entities` | `entityID` (zero-padded, e.g. `ent_000001`) | `*Entity` | Primary Entity store (ordered by creation!) — `O(log E)` |
| `relations` | `relID` (zero-padded, e.g. `rel_000001`) | `*Relation` | Primary Relation store — `O(log R)` |
| `byWorld` | `worldID + ":" + entityID` | `string` (`entityID`) | List entities in a World — `O(log E + k)` |
| `relByWorld` | `worldID + ":" + relID` | `string` (`relID`) | List relations in a World — `O(log R + k)` |
| `outRels` | `fromID + ":" + relID` | `string` (`relID`) | Outgoing adjacency index — `O(log R + k)` |
| `inRels` | `toID + ":" + relID` | `string` (`relID`) | Incoming adjacency index — `O(log R + k)` |
| `byType` | `entityType + ":" + entityID` | `string` (`entityID`) | Global filter by type (and `/timeline` via `event:`) — `O(log E + k)` |
| `byWorldType` | `worldID + ":" + entityType + ":" + entityID` | `string` (`entityID`) | World-scoped filter by type — `O(log E + k)` |
| `byTag` | `tag + ":" + entityID` | `string` (`entityID`) | Clickable tag chip filter (`/tag/{tag}`) — `O(log E + k)` |
| `byCreator` | `creatorAddr + ":" + entityID` | `string` (`entityID`) | Creator lookup — `O(log E + k)` |
| `votes` | `targetID + ":" + voterAddr` | `int` (`+1` or `-1`) | Deduplicated vote tracking + vote-flip/retract — `O(log V)` |
| `contributors` | `addr` | `*ContributorStats` | Proof-of-Lore leaderboard stats — `O(log U)` |

### Key Design Details
- **Zero-Padded Sequential IDs (`ent_000001`, `rel_000001`):** Guarantees lexicographical AVL ordering matches chronological creation order. Reverse iteration (`ReverseIterate`) immediately yields "latest entities" in `O(log E + pageSize)`.
- **Prefix Iteration Helper:** All secondary indexes are queried with `tree.Iterate(prefix, prefix + "\xff", ...)` for clean, bounded `O(log N + k)` range scans.
- **Tag Normalization:** Lowercase, trimmed, alphanumeric + hyphen only, preventing duplicate tags like `"Forest"` vs `"forest"`.
- **UpdateEntity Index Maintenance:** When a creator updates tags on a non-Canon entity, remove old `byTag` entries before inserting new ones.

---

## 5. Canon Governance, Voting & Anti-Rug-Pull Security

### Quorum + Approval Ratio Algorithm
```go
func checkCanon(upvotes, downvotes, quorum, approvalPct int) bool {
    total := upvotes + downvotes
    if total < quorum || total == 0 {
        return false
    }
    return (upvotes * 100) / total >= approvalPct
}
```

### Vote-Flip & Retract State Machine
When `voter` calls `VoteEntity(cur, entityID, val)` where `val ∈ {-1, 0, +1}`:
1. Look up `prev` in `votes` at key `entityID + ":" + voter.String()`.
2. If `prev == val`: return early (no-op / panic with clear error `"vote unchanged"`).
3. Undo `prev` effect:
   - If `prev == 1`: `entity.Upvotes--`
   - If `prev == -1`: `entity.Downvotes--`
4. Apply `val` effect:
   - If `val == 1`: `entity.Upvotes++`; `votes.Set(key, 1)`
   - If `val == -1`: `entity.Downvotes++`; `votes.Set(key, -1)`
   - If `val == 0`: `votes.Remove(key)`
5. Recompute `entity.Score = entity.Upvotes - entity.Downvotes`.
6. If `!entity.IsCanon && checkCanon(entity.Upvotes, entity.Downvotes, world.CanonQuorum, world.CanonApprovalPct)`:
   - Set `entity.IsCanon = true`
   - Increment `world.CanonCount++`
   - Award Canon bonus (`CanonCount++`, `LoreScore += 15`) to `entity.Creator` in `contributors`.
7. Award `+1` to `voter`'s `VotesCast` / `LoreScore` only on first vote for that target (prevents infinite LoreScore farming by flipping votes!).

### Anti-Rug-Pull Canon Lock
- `UpdateEntity(cur, entityID, name, desc, tags)`:
  1. Verify `caller == entity.Creator`.
  2. **Verify `!entity.IsCanon`** — if `entity.IsCanon`, panic: `"cannot edit a Canon entity: Canon is immutable"`.
  3. Update fields, `UpdatedAt`, and `byTag` index.

---

## 6. Interrealm Semantics (`cur realm` / `crossing()`)

All state-mutating entrypoints in `r/<user>/loreweave` and `r/<user>/loreweave_quests` follow modern Gno interrealm conventions:

```go
// In gno.land/r/<user>/loreweave
func CreateEntity(cur realm, worldID, entityType, name, desc, tagsCSV string) string {
    caller := runtime.PreviousRealm().Address()
    // ... validate & delegate to global graph
}

func VoteEntity(cur realm, entityID string, vote int) {
    caller := runtime.PreviousRealm().Address()
    // ... delegate to global graph
}
```

- **Read-only public API functions** (`GetEntity`, `GetRelations`, `IsCanon`, `GetWorld`, `GetContributorStats`) do **not** require `cur realm` because they do not mutate realm state; they return **value copies** (not mutable pointers!) so external realms cannot tamper with Loreweave's internal state!
  - **Security Invariant:** Always return copies (`Entity`, `[]Relation`, `World`) from public realm getters, never raw internal pointers (`*Entity`).

### Live Consumer Realm (`r/<user>/loreweave_quests`)
```go
package loreweave_quests

import (
    "chain/runtime"
    "gno.land/r/<user>/loreweave"
)

func CreateQuest(cur realm, title, description, heroID, placeID string) string {
    if !loreweave.IsCanon(heroID) {
        panic("hero entity must be Canon in Loreweave")
    }
    if !loreweave.IsCanon(placeID) {
        panic("place entity must be Canon in Loreweave")
    }
    hero, _ := loreweave.GetEntity(heroID)
    place, _ := loreweave.GetEntity(placeID)
    // ... create & store quest linked to verified Canon hero + place
}
```
This demonstrates live, verifiable interrealm composition on testnet.

---

## 7. `Render(path string)` Router & Machine-Readable Endpoints

### Route Table
| Route | Description | Key UX Elements |
| :--- | :--- | :--- |
| `/` | Homepage | Top nav, Featured Worlds cards, Top Canon Entities, Latest Entities, clickable Type filters, `txlink` Create World/Entity buttons |
| `/world/{worldID}` | World Dashboard | World stats (Entities, Relations, Canon, Quorum rules), Canon list, Latest list, World-scoped Type filters, `txlink` Add Entity to World |
| `/entity/{id}` | Entity Detail | Type + Canon/Locked badge, Score (`+up / -down`), Description, clickable Tag chips (`/tag/{tag}`), **Inline ASCII 1-hop Relationship Tree**, Incoming & Outgoing relation tables, 1-click `txlink` Upvote / Downvote / Link buttons, link to `/context/{id}` |
| `/type/{type}` | Type Filter | Paginated list of entities of `{type}` |
| `/tag/{tag}` | Tag Filter | Paginated list of entities tagged `{tag}` |
| `/timeline` | Event Timeline | Chronological list of `event` entities with Canon indicators and linked participants |
| `/canon` | Canon Registry | Filtered view showing only locked Canon entities |
| `/leaderboard` | Proof-of-Lore | Ranked Markdown table of top contributors by `LoreScore`, `CanonCount`, `EntitiesCreated`, `RelationsAdded`, `VotesCast` |
| `/create` | Creation Guide | One-click `txlink` templates for `CreateWorld`, `CreateEntity`, `CreateRelation`, `VoteEntity` + copyable `gnokey` CLI commands |
| `/json` & `/world/{id}/json` | JSON Export | Deterministic, properly escaped JSON (`{"worlds":[...],"entities":[...],"relations":[...]}`) for `viewer/index.html` and indexers |
| `/context/{entityID}` | AI / `gnomcp` Brief | Concise, structured Markdown/text context block containing the target entity + its 1-hop Canon neighborhood & relations for LLMs |
| `/export` | Markdown Canon Export | Clean, portable Markdown lorebook of all Canon entities & relations |
| `/search?q=...` | Power-User Search | Direct-URL case-insensitive substring search across entity names, descriptions, and tags |

### Pagination Strategy
- Support `?page=N` (default `1`, `pageSize = 20`) on list routes (`/`, `/world/{id}`, `/type/{type}`, `/tag/{tag}`, `/canon`, `/timeline`) to keep `Render()` fast and within gas/output limits even as worlds grow to hundreds of entities.

---

## 8. Visual Graph Companion (`viewer/index.html`)

- **Zero backend, zero build step:** A single static HTML/JS file (using D3.js or ForceGraph via CDN, or lightweight canvas force layout).
- **Data Flow:**
  1. Queries Gno.land testnet RPC ABCI endpoint (`vm/qrender` with data `gno.land/r/<user>/loreweave:json` or `world/{id}/json`).
  2. Base64-decodes the ABCI response value into the JSON graph payload.
  3. Renders an interactive force-directed graph:
     - Nodes colored by `Type` (Character, Place, Event, Item, Concept, Faction)
     - Gold halo/border on `IsCanon == true` nodes
     - Labeled directed edges for `RelationType`
     - World switcher dropdown + click-a-node inspector sidebar with direct links to `gnoweb` entity pages & `txlink` actions.

---

## 9. Repository Layout

```text
loreweave/
├── p/
│   └── <user>/
│       └── loreweave/
│           ├── gnomod.toml
│           ├── types.gno           # World, Entity, Relation, ContributorStats, constants
│           ├── graph.gno           # Graph struct, AVL CRUD, adjacency indexes, quorum voting, Canon lock
│           ├── json.gno            # Deterministic JSON escaping & serialization helpers
│           ├── render.gno          # Pure Markdown, ASCII tree, AI /context, & txlink helpers
│           └── graph_test.gno      # Comprehensive colocated unit tests
├── r/
│   └── <user>/
│       ├── loreweave/
│       │   ├── gnomod.toml
│       │   ├── loreweave.gno       # Singleton graph, cur realm / crossing() write entrypoints
│       │   ├── api.gno             # Public value-copy read API (GetEntity, GetRelations, IsCanon, etc.)
│       │   ├── render.gno          # Render(path) router & pagination
│       │   └── loreweave_test.gno  # Realm & crossing() tests
│       └── loreweave_quests/
│           ├── gnomod.toml
│           ├── quests.gno          # Live consumer realm importing r/<user>/loreweave
│           ├── render.gno          # Quest board Render() + txlink buttons
│           └── quests_test.gno     # Cross-realm integration tests
├── scripts/
│   └── seed/
│       ├── deploy.sh               # One-command deploy (p/loreweave -> r/loreweave -> r/loreweave_quests)
│       └── seed_worlds.sh          # One-command seeding of Aetheria + Gnome Tavern Lore (25+ entities, 40+ rels)
├── viewer/
│   └── index.html                  # Interactive force-graph companion querying vm/qrender
├── docs/
│   ├── prd.md
│   ├── architecture.md
│   ├── project-plan.md
│   ├── TODO.md
│   ├── memory.md
│   ├── handoff.md
│   ├── hackathon-skill.md
│   └── 20-phase-prompts.md
├── plan.md
└── README.md
```
