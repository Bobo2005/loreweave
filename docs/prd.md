# Loreweave — Product Requirements Document (PRD)

**Project Name:** Loreweave (strictly no `"Gno"` prefix)  
**Hackathon:** Gno.land Gnome Tavern Hackathon (DoraHacks)  
**Submission Deadline:** December 18, 2026 at 01:00 UTC  
**Category:** Realm + Reusable Pure Package + dApp / Visual Companion  
**Target Outcome:** 1st Place ($2,000 upfront + up to $6,000 Builder Retention Prize = $8,000 total)

---

## 1. Executive Summary

**Loreweave** is a permanent, collaborative, on-chain knowledge graph and worldbuilding platform built natively on **Gno.land**. Communities create **Worlds**, publish structured **Entities** (characters, places, events, items, concepts, factions), connect them with typed **Relations**, and vote them into immutable **Canon**.

Once an entity or relation reaches Canon, it locks against in-place editing (preventing post-approval vandalism or rug-pulls) and becomes trusted on-chain truth that **other Gno realms, games, and AI agents (`gnomcp`)** can read and build upon directly.

### Core Value Proposition
- **For Worldbuilders & Communities:** Collaborative lore that cannot be deleted, hijacked, or secretly altered by a single admin.
- **For Gno.land Developers:** Both a live shared Canon realm (`gno.land/r/<user>/loreweave`) to query *and* a reusable pure Gno library (`gno.land/p/<user>/loreweave`) to embed an independent graph in any realm.
- **For AI Agents & `gnomcp`:** Deterministic `/json` and `/context/{entityID}` routes delivering 1-hop Canon context so LLMs and RPG game masters stay faithful to on-chain truth.

---

## 2. Problem Statement

Shared fictional universes, on-chain game worlds, DAO histories, and community lore currently suffer from three structural flaws:
1. **Fragile, Centralized Storage:** Lore lives in Google Docs, Notion pages, or Discord channels that one admin can edit, delete, or abandon.
2. **No Verifiable Consensus ("What is Official?"):** Communities lack a transparent, tamper-proof way to decide what is official Canon versus fan fiction, and to lock approved Canon against silent edits.
3. **Zero Composability:** External games, dApps, and AI agents cannot programmatically query a Google Doc as deterministic on-chain state.

**Loreweave solves all three** using Gno.land's native strengths: deterministic Go/Gno smart contracts, AVL-backed graph storage, interrealm imports, and human-readable `gnoweb` Markdown interfaces with one-click Adena wallet `txlink` actions.

---

## 3. Target Users & Personas

| Persona | Needs | How Loreweave Serves Them |
| :--- | :--- | :--- |
| **1. Community Contributor / Lore Writer** | Easy way to propose characters, places, events, and vote without learning CLI tools. | Pure `gnoweb` UI with clickable filters, tag chips, and 1-click `txlink` Adena buttons; Proof-of-Lore `/leaderboard` rewards participation. |
| **2. Gno.land Builder / Game Developer** | Trusted on-chain Canon data to power quests, NFTs, RPGs, or badges—or a graph library to embed. | Imports `r/<user>/loreweave` (`GetEntity`, `GetRelations`, `IsCanon`) or embeds `p/<user>/loreweave` (`NewGraph()`). Proven live by `r/<user>/loreweave_quests`. |
| **3. AI Agent / `gnomcp` Operator** | Deterministic, hallucination-free world context for storytelling, RPG game-mastering, or indexing. | Queries `/json`, `/world/{id}/json`, `/export`, and `/context/{entityID}` (1-hop Canon neighborhood). |
| **4. Hackathon Judge (Gno Core Team)** | Clean idiomatic Gno code, working testnet deployment, real interrealm composability, engaging UX. | Zero persistent Go `map`s, modern `cur realm` / `crossing()`, colocated `*_test.gno`, 2 pre-seeded rich worlds, live consumer realm, and interactive visual graph viewer. |

---

## 4. Functional Requirements (MVP — Ship by Dec 18, 2026)

### FR-1: Multi-World System & Pre-Seeded Content
- Users can create isolated **Worlds** (`CreateWorld`), each with a unique ID, name, description, creator, and configurable Canon voting rules (`CanonQuorum`, `CanonApprovalPct`).
- Testnet deployment MUST be pre-seeded via a reproducible CLI script (`scripts/seed/`) with **2 rich worlds** totaling **20–30 interconnected entities and 40+ relations**:
  1. **Aetheria** — Original fantasy world demonstrating creative worldbuilding.
  2. **The Gnome Tavern (Ecosystem Lore)** — Community lore celebrating Gno.land builders, tools, and milestones (without using a `"Gno"` prefix in Loreweave's own name/repo/path).

### FR-2: Entity Management
- Supported entity types: `character`, `place`, `event`, `item`, `concept`, `faction`.
- Fields: `ID`, `WorldID`, `Type`, `Name`, `Description`, `Creator`, `CreatedAt`, `UpdatedAt`, `Tags`, `Upvotes`, `Downvotes`, `Score`, `IsCanon`.
- Validation: Non-empty name/description, valid world, valid entity type, bounded string lengths and tag counts to prevent storage bloat.
- **Edit & Anti-Rug-Pull Canon Lock:** Creators may edit (`UpdateEntity`) their own entity **only while `IsCanon == false`**. Once `IsCanon == true`, in-place edits MUST revert.

### FR-3: Typed Relation / Link System
- Users can link two entities within the same world (`CreateRelation`) with a typed relation (e.g., `lives_in`, `participated_in`, `owns`, `allied_with`, `killed`, `located_in`, `member_of`) and optional description.
- Both outgoing (`fromID`) and incoming (`toID`) relations MUST be indexed in `avl.Tree` adjacency indexes for `O(log n + k)` retrieval.
- Relations also support community Canon voting and lock once `IsCanon == true`.

### FR-4: Quorum + Approval Ratio Canon Voting (With Vote-Flip)
- Any address can vote on an entity or relation: `+1` (upvote), `-1` (downvote), or `0` (retract).
- Changing a vote (e.g., `+1` → `-1` or `+1` → `0`) MUST cleanly adjust `Upvotes`, `Downvotes`, and `Score` without double-counting.
- **Canon Promotion Rule:** An entity or relation automatically becomes `IsCanon = true` when:
  - `(Upvotes + Downvotes) >= world.CanonQuorum` (default e.g. `3`), **AND**
  - `(Upvotes * 100) / (Upvotes + Downvotes) >= world.CanonApprovalPct` (default `66%`).
- Once `IsCanon == true`, Canon status is permanent (cannot be rug-pulled by creator edits).

### FR-5: Proof-of-Lore Leaderboard (`/leaderboard`)
- Track per-address `ContributorStats`: `EntitiesCreated`, `RelationsAdded`, `CanonCount`, `VotesCast`, and weighted `LoreScore` (e.g., `+5` entity created, `+3` relation added, `+15` Canon hit, `+1` vote cast).
- Render a clean ranked leaderboard at `/leaderboard` (global and/or per-world).

### FR-6: Pure `gnoweb` `Render()` UX & `txlink` Actions
- Required routes:
  - `/` — Homepage (featured Worlds, latest entities, top Canon entities, clickable type filters, `txlink` Create button)
  - `/world/{worldID}` — World overview (stats, Canon entities, recent activity, world-scoped filters)
  - `/entity/{id}` — Full entity detail page (badges, description, clickable tag chips, incoming/outgoing relations, inline ASCII/tree 1-hop neighborhood, 1-click `txlink` Upvote / Downvote / Link buttons)
  - `/type/{type}` — Entities filtered by type
  - `/tag/{tag}` — Entities filtered by tag
  - `/timeline` — Chronological listing of `event` entities
  - `/canon` — Canon-only view
  - `/leaderboard` — Proof-of-Lore contributor rankings
  - `/create` — Guided `txlink` templates (Adena pre-filled calls) + `gnokey` CLI examples
  - `/json` & `/world/{worldID}/json` — Deterministic JSON export of worlds, entities, and relations
  - `/context/{entityID}` — Structured AI / `gnomcp` lore brief (entity + 1-hop Canon neighborhood)
  - `/export` — Clean Markdown canon export
  - `/search?q=...` — Power-user direct-URL substring query route
- Every page MUST include a consistent top navigation bar and pagination where lists can grow.

### FR-7: Interrealm API & Live Consumer Realm (`r/<user>/loreweave_quests`)
- `r/<user>/loreweave` exposes public read functions: `GetWorld`, `GetEntity`, `GetRelations`, `GetIncomingRelations`, `GetOutgoingRelations`, `IsCanon`, `IsRelationCanon`, `GetContributorStats`.
- Ship a second deployed realm `gno.land/r/<user>/loreweave_quests` (mini RPG quest board) that imports `r/<user>/loreweave`:
  - Players can post/embark on quests referencing a hero (`character`) and location (`place`) from Loreweave.
  - The quest realm **enforces `loreweave.IsCanon(entityID)`** — rejecting non-Canon entities and accepting them immediately once voted Canon on Loreweave.

### FR-8: Interactive Visual Graph Companion (`viewer/index.html`)
- A zero-build static HTML/JS page that fetches `/json` (or `/world/{id}/json`) via Gno RPC `vm/qrender` and renders an interactive force-directed graph (nodes colored by entity type, gold border for Canon, clickable details panel, links back to `gnoweb`).

---

## 5. Non-Functional Requirements

- **Determinism:** Zero persistent native Go `map`s in state; all persistent collections use `avl.Tree` with deterministic composite keys.
- **Idiomatic Gno Security:** Modern `cur realm` / `crossing()` signatures, caller verification via `runtime.PreviousRealm()` / `runtime.OriginCaller()`, strict input bounds, no panics on malformed `Render()` paths.
- **Test Coverage:** Colocated `*_test.gno` suites in `p/<user>/loreweave`, `r/<user>/loreweave`, and `r/<user>/loreweave_quests` passing `gno test ./...` with 100% pass rate, including cross-realm tests.
- **Reproducibility:** One-command deploy & seed script (`scripts/seed/`) to recover immediately from any testnet reset.
- **Hackathon Compliance:** Zero `"Gno"` prefix in project name, repo name, or realm/package paths.

---

## 6. Success Metrics & Judging Rubric Alignment

| Judging Criterion | Weight | How Loreweave Maximizes Score |
| :--- | :---: | :--- |
| **Technical Quality** | **40%** | Clean `p/` + `r/` separation, `avl.Tree` adjacency indexes, `cur realm`/`crossing()`, Canon immutability lock, quorum/ratio voting, colocated `*_test.gno`, live consumer realm. |
| **User Appeal** | **20%** | Polished `gnoweb` Markdown UX, 1-click `txlink` Adena buttons, 2 pre-seeded rich worlds, Proof-of-Lore `/leaderboard`, interactive visual force-graph viewer. |
| **Creativity** | **20%** | First collaborative on-chain Canon knowledge graph on Gno.land, live Canon-gated quest consumer realm, AI/`gnomcp` `/context/{entityID}` endpoint. |
| **Docs & Demo** | **20%** | Crystal-clear README (architecture diagram, live testnet links, 5-line import guide), full `/docs` suite, crisp 2–4 min demo video showing the complete end-to-end loop. |

---

## 7. Post-Hackathon Retention Strategy (Up to $6,000 Additional Prize)

To qualify for Month 3 ($2,000) and Month 6 ($4,000) Builder Retention Prizes:
- **Direct Transactions (500 M3 / 1,500 M6) & Unique Users (50 M3 / 100 M6):** Drive organic activity through the **Gnome Tavern / Ecosystem Lore** world, weekly Canon Contests on Discord/X, and Proof-of-Lore `/leaderboard` seasons using 1-click `txlink` voting.
- **External Adoption (1+ other project importing Loreweave):** Promote `p/<user>/loreweave` and `r/<user>/loreweave` in `#gnome-tavern-hackathon` and Awesome Gno with copy-paste integration recipes.
- **Active Development (1+ mainnet release/month):** Ship post-hackathon upgrades (Canon `supersedes` revision proposals, shortest-path `/path/{a}/{b}` graph queries, reputation-weighted voting, `gnomcp` agent demo).
