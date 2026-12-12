# Loreweave

> **Where community lore becomes immutable on-chain canon.**

[![Gno Version](https://img.shields.io/badge/Gno-0.9-5b3fe0?style=flat-square)](https://gno.land)
[![Network](https://img.shields.io/badge/Testnet-Onyx%20(onyx--1)-8cf26b?style=flat-square&labelColor=1a1a1a)](https://onyx.testnets.gno.land/r/nym-loreweave001/loreweave)
[![Architecture](https://img.shields.io/badge/Storage-100%25%20AVL%20Tree-ff7a2f?style=flat-square)](docs/architecture.md)
[![Composability](https://img.shields.io/badge/Interrealm-Live%20Consumer%20Realm-d62828?style=flat-square)](https://onyx.testnets.gno.land/r/nym-loreweave001/loreweave_quests)

**Loreweave** is a permanent, collaborative, on-chain knowledge graph and worldbuilding platform built natively on **Gno.land**. Communities create isolated **Worlds**, author interconnected **Entities** (characters, places, events, items, concepts, factions) and typed **Relations**, and vote entries into **permanently locked Canon**—which other Gno realms, on-chain games, and AI agents (`gnomcp`) can import and query as verifiable living truth.

---

## Table of Contents

- [Live Deployments & Quick Links](#live-deployments--quick-links)
- [Why Loreweave?](#why-loreweave)
- [Key Features](#key-features)
- [Architecture](#architecture)
  - [Package & Realm Boundaries](#package--realm-boundaries)
  - [AVL Storage Schema](#avl-storage-schema)
  - [Gno.land Design Invariants](#gnoland-design-invariants)
- [Pre-Seeded Worlds](#pre-seeded-worlds)
- [gnoweb `Render()` Routes](#gnoweb-render-routes)
- [Smart Contract API Reference](#smart-contract-api-reference)
  - [Write Functions (`cur realm`)](#write-functions-cur-realm)
  - [Public Read-Only Interrealm API](#public-read-only-interrealm-api)
  - [Consumer Realm (`loreweave_quests`)](#consumer-realm-loreweave_quests)
  - [Validation & Bounds](#validation--bounds)
- [Developer Integration Guide](#developer-integration-guide)
  - [Option A: Read Live Shared Canon in Your Realm](#option-a-read-live-shared-canon-in-your-realm)
  - [Option B: Embed an Independent Graph via the Pure Library](#option-b-embed-an-independent-graph-via-the-pure-library)
  - [Option C: Query from AI Agents (`gnomcp`) & External Frontends](#option-c-query-from-ai-agents-gnomcp--external-frontends)
- [Companion Web Viewer (`viewer/`)](#companion-web-viewer-viewer)
- [Getting Started, Testing & Deployment](#getting-started-testing--deployment)
  - [Prerequisites](#prerequisites)
  - [Run the Test Suite](#run-the-test-suite)
  - [Run Locally with `gnodev`](#run-locally-with-gnodev)
  - [Deploy & Seed on Onyx Testnet](#deploy--seed-on-onyx-testnet)
  - [Interact via `gnokey` CLI](#interact-via-gnokey-cli)
- [Repository Structure](#repository-structure)
- [Roadmap](#roadmap)
- [Documentation & Resources](#documentation--resources)

---

## Live Deployments & Quick Links

Loreweave is deployed and pre-seeded live on the **Gno.land Onyx Testnet (`onyx-1`)**:

| Component | Path / Endpoint | Link |
| :--- | :--- | :--- |
| **Main Realm (`gnoweb`)** | `gno.land/r/nym-loreweave001/loreweave` | [Open in gnoweb](https://onyx.testnets.gno.land/r/nym-loreweave001/loreweave) |
| **Pure Library** | `gno.land/p/nym-loreweave001/loreweave` | [Inspect Package](https://onyx.testnets.gno.land/p/nym-loreweave001/loreweave) |
| **Consumer Demo Realm** | `gno.land/r/nym-loreweave001/loreweave_quests` | [Open Quest Board](https://onyx.testnets.gno.land/r/nym-loreweave001/loreweave_quests) |
| **Interactive Graph Viewer** | GitHub Pages (`viewer/`) | [Launch Web Viewer](https://bobo2005.github.io/loreweave/) |
| **Proof-of-Lore Leaderboard** | `:leaderboard` | [View Rankings](https://onyx.testnets.gno.land/r/nym-loreweave001/loreweave:leaderboard) |
| **Deterministic JSON Feed** | `:json` | [View Live JSON](https://onyx.testnets.gno.land/r/nym-loreweave001/loreweave:json) |
| **AI / `gnomcp` Context Sample** | `:context/ent_000001` | [View AI Context Brief](https://onyx.testnets.gno.land/r/nym-loreweave001/loreweave:context/ent_000001) |
| **RPC Endpoint** | `onyx-1` | `https://rpc.onyx.testnets.gno.land:443` |

---

## Why Loreweave?

Collaborative wikis, game lore bibles, and community worldbuilding projects live on centralized silos where history can be silently altered, links rot, and external games or AI agents cannot trust or programmatically compose with the underlying canon.

**Loreweave** solves this by leveraging Gno.land's unique strengths—**stateful realms**, **pure reusable packages**, **interrealm composability**, and **native `Render()` Markdown interfaces**:

- **Zero external backend required:** Every page, filter, 1-hop graph, leaderboard, and 1-click Adena wallet transaction (`txlink`) works directly inside `gnoweb`.
- **Tamper-proof Canon:** Once an entity or relation achieves community consensus, it automatically locks on-chain—preventing post-approval "rug-pull" edits into spam.
- **Composable living truth:** Any other Gno realm can import `gno.land/r/nym-loreweave001/loreweave` and gate gameplay, mints, or governance on `loreweave.IsCanon(id)`.

---

## Key Features

### 1. Multi-World Namespaces
Create isolated **Worlds** inside a single Loreweave deployment, each with its own entity/relation graph, statistics, and configurable Canon governance parameters (`CanonQuorum` and `CanonApprovalPct`). Cross-world relations are rejected automatically to preserve universe integrity.

### 2. Typed Entities & Directed Relations
- **6 Canonical Entity Types:** `character`, `place`, `event`, `item`, `concept`, `faction`.
- **Normalized Tagging:** Up to 8 deduplicated tags per entity, automatically indexed for instant `gnoweb` tag-chip browsing (`/tag/{tag}`).
- **Directed Typed Relations:** Connect any two distinct entities in the same world (e.g., `lives_in`, `participated_in`, `owns`, `allied_with`, `located_in`, `member_of`) with optional lore descriptions. Dedicated `outRels` and `inRels` adjacency indexes power $O(\log n + k)$ lookups without full-table scans.

### 3. Quorum + Approval Ratio Canon Governance (with Anti-Rug-Pull Lock)
Rather than a naive net-score threshold, Loreweave uses dual-criteria consensus:
- Community members can **upvote (`+1`)**, **downvote (`-1`)**, **flip** their vote, or **retract (`0`)** cleanly without double-counting.
- An entity or relation is promoted to **Canon** when:
  $$\text{Upvotes} + \text{Downvotes} \ge \text{CanonQuorum} \quad \text{and} \quad \left\lfloor \frac{\text{Upvotes} \times 100}{\text{Upvotes} + \text{Downvotes}} \right\rfloor \ge \text{CanonApprovalPct}$$
  *(Default per world: quorum `3`, approval `66%`.)*
- **Automatic Canon Immutability:** Creators can edit their own draft entities via `UpdateEntity`. The moment `IsCanon` becomes `true`, the entity is permanently locked on-chain—all future in-place edit attempts revert.

### 4. Proof-of-Lore Leaderboard (`/leaderboard`)
Aligned with Gno.land's Proof of Contribution ethos, Loreweave tracks every address's on-chain worldbuilding metrics (`ContributorStats`) and ranks contributors deterministically by `LoreScore`:

| Action | Lore Score | Anti-Farming Protection |
| :--- | :---: | :--- |
| **Entity Created** | `+5` | — |
| **Relation Linked** | `+3` | — |
| **Promoted to Canon** | `+15` | Awarded once upon promotion |
| **Vote Cast** | `+1` | Awarded once per `(targetID, voter)` pair via `voteAwarded` tree |

### 5. First-Class `gnoweb` UX & 1-Click `txlink`
Because `gnoweb` renders Markdown without client-side HTML forms, Loreweave is designed natively for pure `gnoweb` navigation:
- Clickable type filters (`/type/{type}`), world filters (`?world={id}`), and tag chips (`/tag/{tag}`).
- Inline **ASCII 1-hop relationship trees** rendered directly on every entity page.
- Pre-filled **Adena wallet `txlink`** buttons (`gno.land/p/moul/txlink/v0`) for creating worlds/entities/relations, editing drafts, and casting votes in one click.

### 6. Machine-Readable Exports & AI / `gnomcp` Context
- **`/json` & `/world/{worldID}/json`**: Deterministic, properly escaped JSON snapshots of worlds, entities, relations, and leaderboard data for frontends and indexers.
- **`/context/{entityID}`**: Structured AI / `gnomcp`-ready lore brief containing the entity, its Canon status, and its 1-hop neighborhood so LLM game masters and autonomous agents stay faithful to on-chain Canon.
- **`/export`**: Structured Markdown Canon export (global or scoped by `?world={id}`).

### 7. Live Interrealm Consumer Realm (`loreweave_quests`)
To prove composability live on testnet rather than just on paper, `gno.land/r/nym-loreweave001/loreweave_quests` imports `gno.land/r/nym-loreweave001/loreweave` directly. Players can only post quests referencing a **verified Canon Character** and **verified Canon Place** in the same World (`loreweave.IsCanon(...)`). Draft entities are rejected on-chain.

### 8. Companion Interactive Web Viewer (`viewer/`)
A zero-build, static neo-brutalist web interface deployed on GitHub Pages that queries `vm/qrender` directly against Onyx RPC to render a live force-directed knowledge graph, searchable codex, timeline, quest board, leaderboard, and Adena wallet transaction flows.

---

## Architecture

### Package & Realm Boundaries

In Gno.land, **pure packages (`gno.land/p/...`) are stateless and cannot import realms (`gno.land/r/...`)**. Loreweave strictly honors this boundary so builders can either read shared on-chain canon from the main realm or embed their own isolated graph using the pure library:

```text
┌─────────────────────────────────────────────────────────────────────────┐
│                     External Consumers & Interfaces                     │
├───────────────────────────┬──────────────────────────┬──────────────────┤
│  gnoweb + Adena (txlink)  │  AI Agents / gnomcp /    │  Other Gno       │
│  Human Worldbuilders      │  viewer/ (Static App)    │  Realms & Games  │
└─────────────┬─────────────┴────────────┬─────────────┴────────┬─────────┘
              │ Render() + tx calls      │ vm/qrender (/json,   │ import
              │                          │ /context/{id})       │ r/nym-loreweave001/loreweave
              ▼                          ▼                      ▼
┌─────────────────────────────────────────────────────────────────────────┐
│            gno.land/r/nym-loreweave001/loreweave (Main Realm)           │
│  • Holds singleton global *loreweave.Graph state                        │
│  • Crossing write funcs: CreateWorld, CreateEntity, UpdateEntity,       │
│    CreateRelation, VoteEntity, VoteRelation                             │
│  • Public read API: GetWorld, GetEntity, GetRelations, IsCanon, etc.    │
│  • Render(path): 15 gnoweb Markdown, txlink, JSON & AI context routes   │
└─────────────────────────────────┬───────────────────────────────────────┘
                                  │ imports pure library
                                  ▼
┌─────────────────────────────────────────────────────────────────────────┐
│           gno.land/p/nym-loreweave001/loreweave (Pure Package)          │
│  • Types: World, Entity, Relation, ContributorStats, Graph              │
│  • 14 AVL trees with composite keys (zero persistent Go maps)           │
│  • Quorum + approval ratio Canon engine + immutable Canon lock          │
│  • Pure Markdown, ASCII 1-hop graph, JSON & AI Context renderers        │
└─────────────────────────────────▲───────────────────────────────────────┘
                                  │ (optional: embed independent Graph)
┌─────────────────────────────────┴───────────────────────────────────────┐
│       gno.land/r/nym-loreweave001/loreweave_quests (Consumer Realm)     │
│  • Imports gno.land/r/nym-loreweave001/loreweave directly               │
│  • CreateQuest enforces loreweave.IsCanon(heroID) & IsCanon(placeID)    │
│  • Proves live interrealm composability on Onyx testnet                 │
└─────────────────────────────────────────────────────────────────────────┘
```

### AVL Storage Schema

All persistent collections inside `loreweave.Graph` use `gno.land/p/nt/avl/v0` (`*avl.Tree`) with deterministic composite keys and zero-padded 6-digit sequential IDs (`ent_000001`, `rel_000001`) so lexicographical AVL order matches chronological creation order:

| Tree | Key Format | Value | Purpose |
| :--- | :--- | :--- | :--- |
| `worlds` | `worldID` | `*World` | Primary world registry |
| `entities` | `ent_000001` | `*Entity` | Primary entity store |
| `relations` | `rel_000001` | `*Relation` | Primary relation store |
| `contributors` | `addr.String()` | `*ContributorStats` | Proof-of-Lore metrics |
| `byWorld` | `worldID:entityID` | `entityID` | World-scoped entity index |
| `relByWorld` | `worldID:relID` | `relID` | World-scoped relation index |
| `outRels` | `fromID:relID` | `relID` | Outgoing adjacency index ($O(\log n + k)$) |
| `inRels` | `toID:relID` | `relID` | Incoming adjacency index ($O(\log n + k)$) |
| `byType` | `entityType:entityID` | `entityID` | Global entity type index |
| `byWorldType` | `worldID:entityType:entityID` | `entityID` | World + type composite index |
| `byTag` | `tag:entityID` | `entityID` | Normalized tag lookup index |
| `byCreator` | `creatorAddr:entityID` | `entityID` | Creator entity index |
| `votes` | `targetID:voterAddr` | `int` (`+1`/`-1`) | Active per-voter ballot |
| `voteAwarded` | `targetID:voterAddr` | `bool` | Anti-farming LoreScore guard |

### Gno.land Design Invariants

1. **Zero persistent Go `map`s:** Deterministic iteration and idiomatic Gno state storage via `*avl.Tree`.
2. **Modern Gno 0.9 Interrealm Semantics:** State-mutating realm entrypoints accept `cur realm` as their first parameter and authenticate callers via `cur.Previous().Address()`.
3. **Value-Copy Read Safety:** Every public read getter (`GetEntity`, `GetWorld`, `GetRelations`, etc.) returns deep-cloned value copies—never raw internal pointers—preventing external realms from mutating Loreweave state.
4. **Markdown & JSON Injection Safety:** All user-supplied strings are escaped via `EscapeMD`, `EscapeMDBlock`, and deterministic JSON escaping before rendering.

---

## Pre-Seeded Worlds

Rather than launching an empty wiki, `scripts/seed/seed_worlds.ps1` populates Onyx testnet with **2 rich starter worlds**, **26 entities**, **42 typed relations**, **12 locked Canon entities**, **4 Canon relations**, **14 open Drafts** (ready for visitors and judges to vote into Canon), and **3 live Canon-gated quests**:

| World ID | Name | Theme | Entities | Relations |
| :--- | :--- | :--- | :---: | :---: |
| `aetheria` | **Aetheria** | Original high-fantasy universe of sky isles, rangers, ancient relics, and rival factions | 13 | 21 |
| `gnome-tavern` | **The Gnome Tavern** | Gno.land community & ecosystem lore celebrating realms, builders, tools, and milestones | 13 | 21 |

---

## gnoweb `Render()` Routes

### Main Realm (`gno.land/r/nym-loreweave001/loreweave`)

| Route | Description |
| :--- | :--- |
| `/` | Homepage: global stats, featured Worlds, type filters, Top Canon, paginated latest entities, 1-click `txlink` actions |
| `/world/{worldID}` | World dashboard: stats, Canon rules, world Canon registry, world-scoped entity list |
| `/world/{worldID}/json` | Deterministic JSON export scoped to a single World |
| `/entity/{entityID}` | Entity detail: metadata, Canon lock banner, 1-click vote/link/edit `txlink` bar, clickable tag chips, ASCII 1-hop graph, incoming & outgoing relation tables |
| `/type/{type}` | Entities filtered by type (`character`, `place`, `event`, `item`, `concept`, `faction`); supports `?world={id}&page={n}` |
| `/tag/{tag}` | Entities matching a normalized tag; supports `?page={n}` |
| `/timeline` | Chronological feed of `event` entities with connected lore links; supports `?world={id}&page={n}` |
| `/canon` | Official locked Canon registry; supports `?world={id}&page={n}` |
| `/leaderboard` | Proof-of-Lore top 50 contributor rankings |
| `/create` | Guided 1-click Adena `txlink` templates and copy-paste `gnokey` CLI commands |
| `/json` | Full deterministic JSON snapshot of all worlds, entities, relations, and leaderboard |
| `/context/{entityID}` | AI / `gnomcp`-ready structured lore brief (entity + 1-hop Canon neighborhood) |
| `/export` | Structured Markdown Canon export; supports `?world={id}` |
| `/search?q={query}` | Direct-URL substring search across entity names, descriptions, and tags |

### Consumer Realm (`gno.land/r/nym-loreweave001/loreweave_quests`)

| Route | Description |
| :--- | :--- |
| `/` | Canon-Gated Quest Board showing active & completed quests with 1-click `txlink` post/complete actions |
| `/quest/{questID}` | Quest briefing, deep links to the verified Canon Hero & Canon Place on Loreweave, and outcome notes |

---

## Smart Contract API Reference

### Write Functions (`cur realm`)

Exposed by `gno.land/r/nym-loreweave001/loreweave`:

```go
func CreateWorld(cur realm, id, name, desc string, quorum, approvalPct int) string
func CreateEntity(cur realm, worldID, entityType, name, desc, tagsCSV string) string
func UpdateEntity(cur realm, entityID, name, desc, tagsCSV string)
func CreateRelation(cur realm, fromID, toID, relType, desc string) string
func VoteEntity(cur realm, entityID string, vote int)     // +1 upvote, -1 downvote, 0 retract
func VoteRelation(cur realm, relID string, vote int)      // +1 upvote, -1 downvote, 0 retract
```

### Public Read-Only Interrealm API

Exposed by `gno.land/r/nym-loreweave001/loreweave` (all return safe value copies):

```go
func GetWorld(worldID string) (lw.World, bool)
func ListWorlds() []lw.World
func GetEntity(entityID string) (lw.Entity, bool)
func GetRelation(relID string) (lw.Relation, bool)
func GetRelations(entityID string) []lw.Relation
func GetOutgoingRelations(entityID string) []lw.Relation
func GetIncomingRelations(entityID string) []lw.Relation
func IsCanon(entityID string) bool
func IsRelationCanon(relID string) bool
func GetContributorStats(addr address) (lw.ContributorStats, bool)
func GetLeaderboard(limit int) []lw.ContributorStats
func WorldCount() int
func EntityCount() int
func RelationCount() int
```

### Consumer Realm (`loreweave_quests`)

Exposed by `gno.land/r/nym-loreweave001/loreweave_quests`:

```go
func CreateQuest(cur realm, title, description, heroID, placeID string) string
func CompleteQuest(cur realm, questID, outcomeNote string)
func GetQuest(questID string) (Quest, bool)
func QuestCount() int
```

### Validation & Bounds

Defined in `p/nym-loreweave001/loreweave/types.gno` to prevent storage bloat:

| Field | Constraint |
| :--- | :--- |
| `World.ID` | 1–32 chars (normalized slug: `a-z`, `0-9`, `-`, `_`) |
| `World.CanonQuorum` | `>= 1` (default `3`) |
| `World.CanonApprovalPct` | `50`–`100` (default `66`) |
| `Entity.Name` / `World.Name` | 1–80 chars |
| `Entity.Description` / `World.Description` | 1–2,000 chars |
| `Entity.Tags` | Max 8 tags, max 24 chars each, max 256-char CSV |
| `Relation.RelationType` | 1–32 chars (normalized slug) |
| `Relation.Description` | 0–500 chars |

---

## Developer Integration Guide

### Option A: Read Live Shared Canon in Your Realm

Import `gno.land/r/nym-loreweave001/loreweave` directly to gate game mechanics, NPCs, items, or governance on verified community Canon:

```go
package mygame

import (
	lw "gno.land/p/nym-loreweave001/loreweave"
	loreweave "gno.land/r/nym-loreweave001/loreweave"
)

func SpawnCanonHero(cur realm, heroID string) string {
	if !loreweave.IsCanon(heroID) {
		panic("only verified Canon heroes can enter this dungeon")
	}

	hero, ok := loreweave.GetEntity(heroID)
	if !ok || hero.Type != lw.TypeCharacter {
		panic("invalid Canon character")
	}

	// Inspect the hero's Canon neighborhood (allies, items, home place, etc.)
	rels := loreweave.GetRelations(heroID)
	_ = rels

	return hero.Name
}
```

> See [`r/nym-loreweave001/loreweave_quests/quests.gno`](r/nym-loreweave001/loreweave_quests/quests.gno) for a complete, deployed example.

### Option B: Embed an Independent Graph via the Pure Library

Import `gno.land/p/nym-loreweave001/loreweave` to instantiate your own private AVL-backed knowledge graph inside any realm:

```go
package myrealm

import lw "gno.land/p/nym-loreweave001/loreweave"

var myUniverse = lw.NewGraph()

func AddLore(cur realm, worldID, name, desc string) string {
	caller := cur.Previous().Address()
	e, err := myUniverse.CreateEntity(caller, worldID, lw.TypeCharacter, name, desc, "npc,merchant")
	if err != nil {
		panic(err.Error())
	}
	return e.ID
}
```

### Option C: Query from AI Agents (`gnomcp`) & External Frontends

Loreweave exposes deterministic machine-readable outputs via Gno's ABCI `vm/qrender` query:

- **Full Graph JSON:** `gno.land/r/nym-loreweave001/loreweave:json`
- **Single-World JSON:** `gno.land/r/nym-loreweave001/loreweave:world/aetheria/json`
- **AI / `gnomcp` 1-Hop Context Brief:** `gno.land/r/nym-loreweave001/loreweave:context/ent_000001`
- **Markdown Canon Export:** `gno.land/r/nym-loreweave001/loreweave:export?world=aetheria`

---

## Companion Web Viewer (`viewer/`)

The `viewer/` directory contains a lightweight, zero-build static web application (deployed automatically to GitHub Pages via [`.github/workflows/pages.yml`](.github/workflows/pages.yml)) that talks directly to Gno RPC (`vm/qrender`) and integrates with the **Adena Wallet** (`viewer/wallet.js`).

### Pages Included
- **`index.html`** — World hub, live on-chain stats, and featured Canon showcase
- **`graph.html`** — Interactive force-directed knowledge graph (color-coded by entity type, filterable by world/type/Canon status, clickable node inspector)
- **`codex.html`** — Searchable, filterable entity codex with inline voting and draft editing
- **`timeline.html`** — Chronological world history feed
- **`quests.html`** — Live view of `loreweave_quests` with Canon-gated quest posting and completion
- **`leaderboard.html`** — Proof-of-Lore contributor rankings
- **`create.html`** — Guided creation studio for Worlds, Entities, and Relations (Adena signing + `txlink` fallback)
- **`how-it-works.html`** — Visual architecture and Canon governance walkthrough

### URL Configuration Overrides
Point the viewer at any local `gnodev` instance or custom testnet deployment without editing code:

```text
https://bobo2005.github.io/loreweave/?rpc=http://127.0.0.1:26657&gnoweb=http://127.0.0.1:8888&realm=gno.land/r/nym-loreweave001/loreweave
```

### Run the Viewer Locally

```bash
# Using Python
python -m http.server 8080 --directory viewer

# Or using Node.js
npx serve viewer
```

---

## Getting Started, Testing & Deployment

### Prerequisites

- **Gno Toolchain (`gno`, `gnodev`, `gnokey`)** — [Official Gno.land Installation Guide](https://docs.gno.land/builders/getting-started)
- **Adena Wallet** *(optional, for browser transactions)* — [adena.app](https://adena.app)

### Run the Test Suite

Loreweave includes **13 colocated unit, security, and cross-realm integration test suites** covering AVL indexing, vote-flip/retraction, anti-farming guards, Canon immutability locks, value-copy safety, Markdown/JSON XSS escaping, all 15 `Render()` routes, and cross-realm `loreweave_quests` Canon gating:

```bash
# Run all tests across the workspace
gno test -v ./p/nym-loreweave001/loreweave ./r/nym-loreweave001/loreweave ./r/nym-loreweave001/loreweave_quests
```

| Package / Realm | Test Coverage |
| :--- | :--- |
| `p/nym-loreweave001/loreweave/graph_test.gno` | World defaults, entity CRUD & tag reindexing, adjacency & cross-world rejection, vote-flip & anti-farming, pagination/search, JSON escaping, ASCII graph/AI context/export, security edge cases |
| `r/nym-loreweave001/loreweave/loreweave_test.gno` | Multi-user `cur realm` crossing & Canon lock, value-copy API safety, all 15 `Render()` routes, Markdown/XSS edge cases |
| `r/nym-loreweave001/loreweave_quests/quests_test.gno` | Cross-realm Canon verification (accepts Canon hero + place, rejects drafts, mismatched types, and cross-world pairs) & quest completion |

### Run Locally with `gnodev`

Start a local Gno node and `gnoweb` server pointing at this workspace:

```bash
gnodev -paths ./p/nym-loreweave001/loreweave,./r/nym-loreweave001/loreweave,./r/nym-loreweave001/loreweave_quests
```

Then open `http://127.0.0.1:8888/r/nym-loreweave001/loreweave` in your browser.

### Deploy & Seed on Onyx Testnet

Reproducible one-command scripts in [`scripts/seed/`](scripts/seed/README.md) deploy all three packages/realms in dependency order and seed both starter worlds plus live Canon-gated quests in under 2 minutes (ideal for fresh launches or recovery after a testnet reset).

**Windows (PowerShell):**
```powershell
# 1. Deploy p/loreweave -> r/loreweave -> r/loreweave_quests
.\scripts\seed\deploy.ps1

# 2. Seed Aetheria + The Gnome Tavern + Canon Votes + Quests
.\scripts\seed\seed_worlds.ps1
```

**Linux / macOS (Bash):**
```bash
bash ./scripts/seed/deploy.sh
```

### Interact via `gnokey` CLI

```bash
# Create an Entity
gnokey maketx call \
  -pkgpath "gno.land/r/nym-loreweave001/loreweave" \
  -func "CreateEntity" \
  -args "aetheria" -args "character" -args "Aria the Wanderer" \
  -args "A skilled sky-isle ranger who guards the northern passes." \
  -args "ranger,hero,sky-isle" \
  -gas-fee 1000000ugnot -gas-wanted 2000000 \
  -broadcast -chainid "onyx-1" \
  -remote "https://rpc.onyx.testnets.gno.land:443" <YOUR_KEY>

# Create a Directed Relation
gnokey maketx call \
  -pkgpath "gno.land/r/nym-loreweave001/loreweave" \
  -func "CreateRelation" \
  -args "ent_000001" -args "ent_000002" \
  -args "lives_in" -args "Dwells in the Whispering Woods" \
  -gas-fee 1000000ugnot -gas-wanted 2000000 \
  -broadcast -chainid "onyx-1" \
  -remote "https://rpc.onyx.testnets.gno.land:443" <YOUR_KEY>

# Vote an Entity toward Canon (+1 upvote, -1 downvote, 0 retract)
gnokey maketx call \
  -pkgpath "gno.land/r/nym-loreweave001/loreweave" \
  -func "VoteEntity" -args "ent_000001" -args "1" \
  -gas-fee 1000000ugnot -gas-wanted 2000000 \
  -broadcast -chainid "onyx-1" \
  -remote "https://rpc.onyx.testnets.gno.land:443" <YOUR_KEY>
```

---

## Repository Structure

```text
loreweave/
├── gnowork.toml                                    # Gno workspace configuration (gno 0.9)
├── p/
│   └── nym-loreweave001/
│       └── loreweave/                              # Pure reusable knowledge-graph library
│           ├── gnomod.toml
│           ├── types.gno                           # Structs, constants, validation & tag normalization
│           ├── graph.gno                           # AVL-backed Graph, adjacency indexes & Canon engine
│           ├── render.gno                          # Markdown, ASCII 1-hop graph, AI context & export helpers
│           ├── json.gno                            # Deterministic JSON serializer & escaping
│           └── graph_test.gno                      # Colocated unit & security tests
├── r/
│   └── nym-loreweave001/
│       ├── loreweave/                              # Main stateful Canon realm
│       │   ├── gnomod.toml
│       │   ├── loreweave.gno                       # cur realm crossing write entrypoints
│       │   ├── api.gno                             # Value-copy public read-only interrealm API
│       │   ├── render.gno                          # 15-route gnoweb Render() router + txlink actions
│       │   └── loreweave_test.gno                  # Realm, crossing & Render() test suite
│       └── loreweave_quests/                       # Live Canon-gated consumer demo realm
│           ├── gnomod.toml
│           ├── quests.gno                          # Imports r/nym-loreweave001/loreweave & checks IsCanon()
│           ├── render.gno                          # Quest Board gnoweb UI + txlink actions
│           └── quests_test.gno                     # Cross-realm Canon-gating integration tests
├── scripts/
│   └── seed/                                       # One-command deploy & starter-world seeding scripts
│       ├── deploy.ps1
│       ├── deploy.sh
│       ├── seed_worlds.ps1
│       └── README.md
├── viewer/                                         # Static companion web app (GitHub Pages)
│   ├── index.html                                  # Home & World Explorer
│   ├── graph.html                                  # Interactive force-directed knowledge graph
│   ├── codex.html                                  # Searchable Entity Codex
│   ├── timeline.html                               # Chronological Events Timeline
│   ├── quests.html                                 # Canon-Gated Quest Board UI
│   ├── leaderboard.html                            # Proof-of-Lore Leaderboard
│   ├── create.html                                 # Guided Creation Studio
│   ├── how-it-works.html                           # Architecture & Canon Guide
│   ├── app.js                                      # vm/qrender RPC client & UI renderer
│   ├── wallet.js                                   # Adena wallet integration & tx signing
│   └── styles.css                                  # Neo-brutalist design system
├── docs/                                           # Architecture, PRD, roadmap & engineering logs
│   ├── architecture.md
│   ├── prd.md
│   ├── project-plan.md
│   └── memory.md
└── .github/
    └── workflows/
        └── pages.yml                               # Automated GitHub Pages deployment for viewer/
```

---

## Roadmap

- [x] **Core Pure Library (`p/nym-loreweave001/loreweave`)** — AVL-backed graph, composite indexes, quorum Canon voting, immutable Canon lock, JSON/AI context helpers
- [x] **Main Realm (`r/nym-loreweave001/loreweave`)** — Multi-world state, 15 `gnoweb` routes, 1-click Adena `txlink` actions, Proof-of-Lore leaderboard
- [x] **Live Consumer Realm (`r/nym-loreweave001/loreweave_quests`)** — On-chain proof of interrealm Canon composability
- [x] **Pre-Seeded Onyx Testnet Launch** — `Aetheria` & `The Gnome Tavern` with reproducible one-command deploy & seed scripts
- [x] **Companion Interactive Graph Viewer (`viewer/`)** — Force-directed graph, Adena wallet integration, automated GitHub Pages deployment
- [ ] **Branching & Alternative Timelines** — Forkable Canon branches for multiverse worldbuilding
- [ ] **Reputation-Weighted Canon Governance** — Weight votes by on-chain Proof-of-Lore or ecosystem reputation
- [ ] **Superseding Canon Revisions** — Formal community proposals to evolve locked Canon while preserving immutable history
- [ ] **AI Storyteller & `gnomcp` Tooling** — First-class MCP templates for RPG game masters and autonomous worldbuilding agents

---

## Documentation & Resources

- **Technical Architecture:** [`docs/architecture.md`](docs/architecture.md)
- **Product Requirements (PRD):** [`docs/prd.md`](docs/prd.md)
- **Deploy & Seed Scripts Guide:** [`scripts/seed/README.md`](scripts/seed/README.md)
- **Gno.land Documentation:** [docs.gno.land](https://docs.gno.land)
- **Gno.land Testnet Faucet:** [faucet.gno.land](https://faucet.gno.land)
- **Adena Wallet:** [adena.app](https://adena.app)
- **Build with AI (`gnomcp`):** [mcp.gno.dev](https://mcp.gno.dev)
