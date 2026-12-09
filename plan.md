# Loreweave – Project Plan
**Gno.land Gnome Tavern Hackathon Submission**  
**Category:** Realm + dApp  
**Target:** Top 1 (Creativity + Technical Quality + User Appeal + Docs/Demo)

---

## 1. Project Vision

**One-sentence vision:**  
A permanent, collaborative, on-chain knowledge graph and worldbuilding platform where communities create, link, and vote on shared lore (characters, places, events, rules) that other realms and games can import as living truth.

**Why this wins:**
- Extremely unique on Gno.land (no existing equivalent)
- Perfect use of Gno strengths: stateful realms + beautiful `Render()` + interrealm composition
- High creativity + high usefulness
- Strong retention potential (other projects will import it)
- Pure gnoweb experience (minimal need for external frontend)

**Selected Project Name (no “Gno” prefix):** **Loreweave**

**Backup Name Options:**
- Chronicle
- Mythos
- Canon
- Weave
- Loreforge
- Aether

---

## 2. Goals & Success Criteria

### Primary Goals (Hackathon)
- Fully working realm deployed on Gno.land testnet
- Public GitHub repository
- Excellent `Render()` experience (usable purely via gnoweb)
- Clear demo video
- High-quality README
- At least one pure package that other projects can import

### Success Metrics for Judging
| Criteria              | Weight | How we score high                                      |
|-----------------------|--------|--------------------------------------------------------|
| Technical Quality     | 40%    | Clean Gno code, proper interrealm usage, solid data model, tests |
| Creativity            | 20%    | Completely original concept on Gno.land                |
| User Appeal           | 20%    | Beautiful, navigable Render pages + easy creation flow |
| Docs & Demo           | 20%    | Crystal-clear README + polished demo video             |

### Retention Goals (for Builder Retention Prize)
- Other projects import the pure package or call the realm
- Continuous updates after winners are announced
- Growing number of entities and unique users

---

## 3. Core Features

### MVP (Must ship by Dec 18)
1. **Multi-World & Entity System (Pre-Seeded)**
   - Support multiple isolated **Worlds** (namespaces) inside Loreweave, each with its own entities, relations, and canon quorum settings
   - Pre-seed **2 rich worlds** on testnet (20–30 interconnected entities, 40+ relations) so judges never see an empty wiki:
     - **Aetheria** (original fantasy starter world)
     - **The Gnome Tavern / Ecosystem Lore** (relatable Gno ecosystem lore celebrating builders, tools, and milestones — while keeping the project name strictly free of any "Gno" prefix)
   - Entity types: Character, Place, Event, Item, Concept, Faction
   - Each entity has: `worldID`, `name`, `description`, `type`, `creator`, `creation time`, `tags`

2. **Relation / Link System**
   - Create directed or undirected links between entities within a world
   - Link types (examples): "lives in", "participated in", "owns", "allied with", "killed", "located in", "member of"
   - Optional description on the link

3. **Quorum + Ratio Canon Voting (With Vote-Flip)**
   - Anyone can propose an entity or relation
   - Community can upvote (`+1`), downvote (`-1`), flip their vote, or retract (`0`) without double-counting
   - Marked **Canon** when `totalVotes >= quorum && approval >= 66%` (configurable per World) instead of a naive raw net score

4. **Browsing, Discovery & Machine-Readable Export (via Render)**
   - Home page with featured Worlds, latest entities, and top canon entities
   - Entity detail page with all incoming & outgoing relations + ASCII/tree local graph view
   - Clickable type filters (`/type/{type}`) and tag chips (`/tag/{tag}`) designed for pure `gnoweb` navigation (plus `/search?q=...` as a power-user/URL route)
   - One-click `txlink` action buttons (Adena wallet links for Upvote, Downvote, Create Entity, Add Relation)
   - Timeline view of events
   - **Proof-of-Lore Leaderboard (`/leaderboard`)** tracking each contributor's on-chain Lore Score (entities created, Canon hits, relations added, and votes cast) — aligned with Gno.land's Proof of Contribution ethos and driving direct user transactions
   - **Machine-readable `/json`, `/export`, and AI `/context/{entityID}` routes** so `gnomcp` / AI agents (e.g., RPG game masters or story agents) and external frontends can pull an entity + its 1-hop Canon neighborhood deterministically

5. **Ownership & Permissions (Anti-Rug-Pull Canon Lock)**
   - Creators can edit their own **non-Canon** entities
   - Once an entity or relation reaches **Canon**, it becomes **automatically immutable/locked** so it cannot be silently edited into spam after community approval (future updates require a new superseding revision proposal)

6. **Interrealm Composability, Pure Library & Live Consumer Realm**
   - **Pure package (`gno.land/p/<user>/loreweave`)**: reusable graph/store library, types, canon voting logic, and Markdown render helpers that any other realm can embed
   - **Live realm public read API (`gno.land/r/<user>/loreweave`)**: other realms import the realm directly to:
     - Get entity by ID (`GetEntity`)
     - Get incoming/outgoing relations of an entity (`GetRelations`)
     - Check if an entity or relation is Canon (`IsCanon`)
   - **Live consumer demo realm (`gno.land/r/<user>/loreweave_quests`)**: a second tiny deployed realm (mini RPG quest board / codex) that imports `r/<user>/loreweave` and only lets players interact with **Canon** entities — proving interrealm composability live on testnet

7. **Visual Graph View (Companion Force-Graph Viewer)**
   - Keep `gnoweb` 100% first-class (including an inline ASCII/tree neighborhood view), and add a lightweight static HTML/JS companion viewer querying `vm/qrender` on the `/json` route to render an interactive node-and-edge knowledge graph for the demo video and exploration

### Nice-to-have (if time allows)
- Branching / Alternative timelines (forks of canon)
- Simple comments / discussion on entities
- Reputation weighting on votes (later integration with Barkeep)
- Image / media links (Markdown)
- Export as Markdown story

### Future (Post-hackathon)
- Full branching timelines
- Integration with games (Akkadia-style)
- AI-assisted lore generation via gnomcp
- NFT ownership of major entities
- DAO governance over major canon decisions

---

## 4. Technical Architecture

### High-level Structure

```text
gno.land/p/<user>/loreweave         ← Pure reusable library (types, AVL-backed Graph/Store, quorum canon voting math, Markdown/JSON helpers)
gno.land/r/<user>/loreweave         ← Main stateful realm (holds multi-world state, Render() + /json export, and public read API)
gno.land/r/<user>/loreweave_quests  ← Live consumer demo realm (imports r/<user>/loreweave, gates gameplay on Canon entities)
```

> **Gno Architecture Note:** Pure packages (`gno.land/p/...`) are stateless and **cannot** import realms (`gno.land/r/...`). Therefore, external realms read live shared lore by importing `gno.land/r/<user>/loreweave` directly, while projects that want to embed their own independent knowledge graph import `gno.land/p/<user>/loreweave`.

### Key Design Principles
- Keep shared world state in the main realm (`r/<user>/loreweave`) and reusable data structures/logic in the pure package (`p/<user>/loreweave`)
- Use `avl.Tree` (with composite keys) for all persistent collections instead of native Go `map`s to guarantee deterministic iteration and idiomatic Gno storage
- Maintain dedicated incoming/outgoing adjacency indexes for `O(log n + k)` relation lookups
- Follow modern Gno interrealm semantics (`cur realm` / `crossing()` signatures on state-mutating functions, `runtime.PreviousRealm()` / `runtime.OriginCaller()` for caller checks)
- Enforce Canon immutability: once `IsCanon == true`, in-place edits are rejected
- Colocate unit and cross-realm `*_test.gno` tests inside each package directory
- Clean separation between write functions and `Render()`
- CEI pattern where any payments or stakes are involved later

### Data Model (Simplified)

**World**
```go
type World struct {
    ID               string
    Name             string
    Description      string
    Creator          address
    CreatedAt        time.Time
    CanonQuorum      int // minimum total votes required (e.g., 3)
    CanonApprovalPct int // minimum approval percentage (e.g., 66)
}
```

**Entity**
```go
type Entity struct {
    ID          string
    WorldID     string
    Type        string          // "character", "place", "event", "item", "concept", "faction"
    Name        string
    Description string
    Creator     address
    CreatedAt   time.Time
    UpdatedAt   time.Time
    Tags        []string
    Upvotes     int
    Downvotes   int
    Score       int             // Upvotes - Downvotes
    IsCanon     bool            // true when (Upvotes+Downvotes) >= Quorum && approval >= 66%; immutable once true
}
```

**Relation**
```go
type Relation struct {
    ID           string
    WorldID      string
    FromID       string
    ToID         string
    RelationType string         // "lives_in", "participated_in", etc.
    Description  string
    Creator      address
    CreatedAt    time.Time
    Upvotes      int
    Downvotes    int
    Score        int
    IsCanon      bool           // immutable once true
}
```

**ContributorStats (Proof-of-Lore)**
```go
type ContributorStats struct {
    Address         address
    EntitiesCreated int
    RelationsAdded  int
    CanonCount      int
    VotesCast       int
    LoreScore       int // weighted contribution score
}
```

### Storage (All `avl.Tree`, Zero Persistent Go `map`s)

- `worlds` → `*avl.Tree` (key: `worldID` → `*World`)
- `entities` → `*avl.Tree` (key: `entityID` → `*Entity`)
- `relations` → `*avl.Tree` (key: `relID` → `*Relation`)
- `contributors` → `*avl.Tree` (key: `addr` → `*ContributorStats`) — Proof-of-Lore contributor stats
- `byWorld` → `*avl.Tree` (key: `worldID + ":" + entityID` → `entityID`)
- `outRels` → `*avl.Tree` (key: `fromID + ":" + relID` → `relID`) — outgoing adjacency index
- `inRels` → `*avl.Tree` (key: `toID + ":" + relID` → `relID`) — incoming adjacency index
- `byType` → `*avl.Tree` (key: `worldID + ":" + entityType + ":" + entityID` → `entityID`)
- `byTag` → `*avl.Tree` (key: `worldID + ":" + tag + ":" + entityID` → `entityID`)
- `byCreator` → `*avl.Tree` (key: `creatorAddr + ":" + entityID` → `entityID`)
- `votes` → `*avl.Tree` (key: `targetID + ":" + voterAddr` → `int`, `+1`, `-1`, or removed on retract `0`)
- Sequential counters for next entity and relation IDs

---

## 5. User Flows

### Flow 1: Create a Character
1. User clicks the `txlink` "Create Entity" button in `gnoweb` (or calls `CreateEntity(cur, "character", "Aria the Wanderer", "A skilled ranger...", tags)`)
2. Entity is created with `Score = 0`, `IsCanon = false` (editable by creator while non-Canon)
3. Community members upvote/downvote via `txlink` buttons
4. Once voting criteria are met → `IsCanon = true` and the entity is automatically locked against in-place edits

### Flow 2: Link Two Entities
1. User calls `CreateRelation(cur, fromID, toID, "lives_in", "Aria lives in the Whispering Woods")`
2. Relation is indexed in both `outRels` (`fromID:relID`) and `inRels` (`toID:relID`)
3. Relation appears immediately on both entity pages without full-table scans

### Flow 3: Browse
1. User opens the realm in `gnoweb`
2. Sees homepage with latest + top canon entities, clickable type/tag filters, and `txlink` action buttons
3. Clicks into an entity → sees full description, Canon badge, incoming/outgoing relations, and 1-click vote links
4. Navigates the graph by clicking related entities or tag chips

### Flow 4: Other Project Uses Loreweave
**Option A — Read live shared canon from the Loreweave realm:**
```go
import "gno.land/r/<user>/loreweave"

entity, ok := loreweave.GetEntity("char_123")
relations := loreweave.GetRelations("char_123")
if loreweave.IsCanon("char_123") {
    // Use verified canon entity in your game/dApp
}
```

**Option B — Embed an independent Loreweave graph using the pure library:**
```go
import "gno.land/p/<user>/loreweave"

var myWorld = loreweave.NewGraph()
```

---

## 6. Render() Design (Critical for User Appeal)
The entire user experience should feel great purely on `gnoweb` (which renders Markdown without client-side JS forms).

### Main Routes
- `/` → Homepage (featured Worlds + latest + top canon + clickable type filters + `txlink` create button)
- `/world/{worldID}` → World dashboard (stats, canon entities, recent activity, world-scoped filters)
- `/entity/{id}` → Full entity page (description, tags as clickable chips, incoming/outgoing relations, inline ASCII/tree neighborhood view, `txlink` upvote/downvote/link buttons)
- `/type/{type}` → List of all entities of that type (clickable filter)
- `/tag/{tag}` → List of all entities matching a tag (clickable tag chip destination)
- `/timeline` → Chronological events
- `/canon` → Only canon entities
- `/leaderboard` → Proof-of-Lore contributor rankings (Lore Score, Canon hits, entities created, votes cast)
- `/create` → Guided `txlink` templates (one-click Adena wallet pre-filled calls) + CLI examples
- `/json` and `/world/{worldID}/json` → Deterministic machine-readable JSON export for `gnomcp` / AI agents and the interactive graph viewer
- `/context/{entityID}` → AI / `gnomcp`-ready structured lore brief (the entity + its 1-hop Canon neighborhood and key relations) so LLMs or game masters stay faithful to on-chain Canon
- `/export` → Structured Markdown canon export
- `/search?q=...` → Power-user / direct-URL query route (not dependent on an HTML search form)

### Companion Visual Graph Viewer (Optional Static UI)
- A lightweight static HTML/JS page querying `vm/qrender` on `/json` to render an interactive force-directed knowledge graph (nodes = entities colored by type/canon status, edges = relations), making the demo video visually unforgettable while keeping `gnoweb` 100% self-sufficient.

### Design Goals
- Clean Markdown with clear navigation bar on every page
- First-class `txlink` action buttons (Upvote, Downvote, Create Entity, Add Relation) so users never have to craft CLI commands manually
- Clickable type filters and tag chips instead of relying on unsupported JS input forms
- Clear badges (Canon / Locked, Score, Entity Type)
- Clickable links between related entities
- Mobile-friendly layout as much as possible
7. Implementation Roadmap (Aggressive – 13 days left)
Phase 1: Foundation (Days 1–3)
 Initialize repo + gnomod.toml
 Define core types
 Basic storage (AVL)
 CreateEntity + GetEntity
 Basic Render homepage + entity page
Phase 2: Core Features (Days 4–7)
 Relations system
 Voting system
 Canon logic
 Better Render pages + navigation
 Filtering by type
### Phase 3: Polish & Composability (Days 8–10)
- Finalize pure library (`p/<user>/loreweave`) + realm public read API (`r/<user>/loreweave`)
- Improve `Render()` UX (`txlink` buttons, clickable tag chips, type filters)
- Add `/timeline` and power-user `/search?q=...` route
- Expand colocated `*_test.gno` unit + cross-realm (`crossing()`) tests
- Gas & AVL storage optimization
Phase 4: Submission Ready (Days 11–13)
 Final polish of Render
 Excellent README
 Demo video script + recording
 Deploy to official testnet
 Submission on DoraHacks
## 8. Repository Structure

```text
loreweave/
├── p/
│   └── <user>/
│       └── loreweave/
│           ├── gnomod.toml
│           ├── types.gno          # World, Entity, Relation structs & constants
│           ├── graph.gno          # AVL-backed Graph/Store, adjacency indexes, quorum voting & canon lock
│           ├── render.gno         # Pure Markdown, ASCII graph, JSON & txlink rendering helpers
│           └── graph_test.gno     # Colocated unit tests
├── r/
│   └── <user>/
│       ├── loreweave/
│       │   ├── gnomod.toml
│       │   ├── loreweave.gno      # Stateful realm, cur realm / crossing() write functions
│       │   ├── api.gno            # Public read API (GetEntity, GetRelations, IsCanon)
│       │   ├── render.gno         # Render() router (/, /world, /entity, /type, /tag, /timeline, /canon, /leaderboard, /json, /context, /export, /create, /search)
│       │   └── loreweave_test.gno # Colocated realm & cross-realm tests
│       └── loreweave_quests/
│           ├── gnomod.toml
│           ├── quests.gno         # Live consumer demo realm importing r/<user>/loreweave (Canon-gated quests)
│           └── quests_test.gno    # Cross-realm integration tests
├── scripts/
│   └── seed/                      # Reproducible CLI scripts to seed Aetheria + Tavern Lore on testnet
├── viewer/
│   └── index.html                 # Lightweight static HTML/JS force-graph viewer querying /json via vm/qrender
├── README.md
├── plan.md                        # this file
└── docs/
    ├── architecture.md
    └── user-guide.md
```
## 9. Risks, Rules & Retention Traps

| Risk | Mitigation |
| :--- | :--- |
| Scope too big | Strict MVP focus – entities + relations + quorum voting + Render |
| Ugly Render pages | Spend serious time on Markdown UX, clickable filters & `txlink` |
| Storage costs | Keep descriptions reasonable, use `avl.Tree` composite keys |
| Low adoption after hackathon | Make `p/<user>/loreweave` easy to import + ship live consumer realm |
| Naming conflict | Check availability early, have 2–3 backup names |
| Testnet reset during judging | Maintain a one-command CLI deploy + world-seeding script in `scripts/seed/` |

### Rules & Retention Prize Traps to Watch
- **Naming rule (Disqualification Risk):** **"Loreweave"** and **"Chronicle"** are both completely safe (no `Gno` prefix). Make sure the **GitHub repo name** and **realm/package paths** also avoid any `gno-` prefix just to be 100% safe.
- **Builder Retention Prize ($8,000 total upside for 1st Place):**
  - **Direct transactions rule:** Requires **500 direct transactions by month 3 / 1,500 by month 6** (*"transactions that directly call your realm, not cross-realm calls from another realm"*), **50/100 unique addresses**, **20/50 MAU**, and **1+ other project importing/using it** (team-funded wallets do not count).
  - **How Loreweave hits both:** Multi-world support + 1-click voting/creation via `txlink` drives direct user transactions on `r/<user>/loreweave`, while shipping `p/<user>/loreweave` as a clean pure library drives adoption by other builders.
- **Testnet reset risk:** The Gno.land testnet may reset or go unavailable at any time. Keep a reproducible CLI script (`scripts/seed/`) to redeploy `p/<user>/loreweave`, `r/<user>/loreweave`, `r/<user>/loreweave_quests`, and re-seed both worlds in one command in case the testnet resets before or during judging.

### Audience & Growth Strategy (For the Builder Retention Prize)
- **Reality check:** An empty worldbuilding app will not attract 50–100 unique users by itself.
- **How to attract real users:** Give the community an immediate, fun reason to show up and interact. Pre-seeding a **Gnome Tavern / Gno.land Community Lore** world—where builders add their own characters, projects, and milestones and vote each other into Canon via 1-click `txlink` buttons—gives the Gno Discord community an instant reason to visit, share, and send direct transactions.
- **Retention milestones alignment:** Combining this community lore hook (plus regular Canon contests/updates on Discord and X) with the reusable `p/<user>/loreweave` package directly targets the Retention Prize checkpoints (**50 unique users / 500 direct transactions / 20 MAU / 200 community members by Month 3**, and **100 unique users / 1,500 direct transactions / 50 MAU / 500 community members by Month 6**, plus **1+ other project importing Loreweave**).

## 10. Submission Checklist
- [ ] Live deployment link on testnet (`r/<user>/loreweave` + `r/<user>/loreweave_quests`)
- [ ] Public GitHub repository (no `gno-` prefix)
- [ ] Genuine Gno realm + reusable pure package (`p/<user>/loreweave`)
- [ ] Reproducible one-command deploy & world-seeding script (`scripts/seed/`)
- [ ] High-quality README (what it is, how to use, how to import)
- [ ] Demo video (2–4 minutes) showing creation → linking → browsing → canon → consumer realm
- [ ] Short project description
- [ ] No “Gno” prefix in project name, repo name, or realm path
- [ ] Clean, well-commented code with passing `gno test` suite
## 11. Why This Can Win Top 1

- **Creativity:** Completely new category on Gno.land
- **Technical:** Real data modeling + interrealm design + quorum canon governance
- **User Appeal:** Beautiful pure `gnoweb` experience + interactive visual graph viewer
- **Composability:** Proven live on testnet via a companion consumer realm + pure library
- **Retention:** Multi-world structure + easy `txlink` voting + machine-readable export for AI agents and other builders

### Five Upgrades: Builder Award ($500) → Top 1 ($2,000 + Up to $6,000 Retention)

| Upgrade | Rubric Impact | Why It Wins |
| :--- | :--- | :--- |
| **1. Ship a live consumer realm** (`r/<user>/loreweave_quests` or mini RPG/codex) | Technical (40%) + Creativity (20%) | Don't just claim composability in the README — prove it on testnet with a 2nd tiny realm that imports `r/<user>/loreweave` and only lets players interact with **Canon** entities. |
| **2. Support multiple "Worlds" + pre-seed 2 rich worlds** | User Appeal (20%) | An empty wiki with 3 dummy characters feels like a toy. Pre-seed 20–30 interconnected entities and 40+ relations across two worlds: (a) a fantasy world (**Aetheria**), and (b) **Gno Ecosystem / Tavern Lore** (judges will immediately recognize and smile at it). |
| **3. Quorum + Ratio Canon Voting (with vote-flip)** | Technical (40%) | Replace raw `score >= N` with `totalVotes >= quorum && approval >= 66%`, allowing users to flip `+1` ↔ `-1` or retract without double-counting. |
| **4. Visual Graph View (Companion Force-Graph + Render ASCII/Tree)** | User Appeal (20%) + Demo (20%) | A "knowledge graph" demo video hits 10x harder when viewers can see the nodes and edges. Even a tiny static HTML/JS page querying `vm/qrender` (via `/json`) to render an interactive force-graph makes the demo video unforgettable while keeping `gnoweb` 100% functional. |
| **5. Machine-readable `/export` and `/json` routes** | Creativity (20%) + Retention | The hackathon specifically highlights `gnomcp` / AI agents. Adding deterministic `/json` and `/export` render routes lets AI agents or external frontends consume on-chain canon effortlessly. |
Next Immediate Actions
Finalize name → Loreweave
Create GitHub repository
Scaffold the realm with gno mod init
Implement basic Entity + Render
Deploy first version to testnet as early as possible
This plan is the single source of truth for the project.
Update it as decisions are made.

