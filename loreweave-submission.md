# About the Project: Loreweave

> **Where community lore becomes immutable on-chain canon.**  
> **A Permanent, Collaborative On-Chain Knowledge Graph & Composable Worldbuilding Protocol on Gno.land**  
> **Live Main Realm (`gnoweb`):** [onyx.testnets.gno.land/r/nym-loreweave001/loreweave](https://onyx.testnets.gno.land/r/nym-loreweave001/loreweave)  
> **Live Consumer Realm (`loreweave_quests`):** [onyx.testnets.gno.land/r/nym-loreweave001/loreweave_quests](https://onyx.testnets.gno.land/r/nym-loreweave001/loreweave_quests)  
> **Live Interactive Graph Viewer:** [bobo2005.github.io/loreweave](https://bobo2005.github.io/loreweave/)  
> **Target Track / Category:** Realm + dApp (Gno.land Gnome Tavern Hackathon)  
> **Deployment Network:** Gno.land Onyx Testnet (`onyx-1`) — Gno `0.9`

---

## Problem Statement

Collaborative worldbuilding, gaming lore bibles, community mythologies, and shared knowledge bases are broken by centralization and lack of composability. Today, every community that tries to build a living universe—whether for an RPG, a DAO, a tabletop campaign, or an open-source ecosystem—runs into four unsolved structural failures:

1. **The Silent Retcon & Rug-Pull Problem:** Community wikis (Fandom, Notion, Google Docs) allow a single admin or original author to silently rewrite, vandalize, or delete established lore after a community has already built art, games, and stories around it. There is no cryptographic guarantee that agreed-upon "Canon" stays immutable.
2. **Dead, Uncomposable Silos:** Even when lore is well-written, it lives as unstructured HTML trapped behind centralized servers, paywalls, and ad trackers. An on-chain game, a smart contract, or an autonomous AI agent cannot trustlessly query *"Is Aria a Canon character in Aetheria, and which places is she allied with?"* and enforce rules based on that answer.
3. **Weak Governance & Vote Manipulation:** Most community boards rely on naive raw upvote counts (`score >= N`) that ignore quorum, fail to handle vote flips or retractions cleanly, and can be gamed by repetitive vote-toggling to farm contributor reputation.
4. **Heavy Frontend & Backend Dependency:** Traditional Web3 apps require centralized indexers, off-chain Postgres databases, and custom frontend servers just to browse entities, filter by tags, or explore relationships—meaning if the team stops paying for hosting, the entire world disappears.

---

## Solution

**Loreweave** is a permanent, collaborative, on-chain knowledge graph and worldbuilding platform engineered natively for **Gno.land (`0.9`)**.

Built as a modular **three-tier Gno architecture**—a pure reusable library (`gno.land/p/nym-loreweave001/loreweave`), a main stateful Canon realm (`gno.land/r/nym-loreweave001/loreweave`), and a live Canon-gated consumer demo realm (`gno.land/r/nym-loreweave001/loreweave_quests`)—Loreweave turns community storytelling into verifiable, composable on-chain truth:

* **100% Native `gnoweb` Experience (Zero Backend Required):** Every World dashboard, Entity detail page, inline ASCII 1-hop relationship graph, type/tag filter, chronological timeline, Proof-of-Lore leaderboard, and 1-click Adena wallet action (`txlink`) renders natively through `Render(path string)` directly from chain state.
* **Quorum + Approval Ratio Canon Governance with Anti-Rug-Pull Lock:** Communities vote entities and relations into **Canon** using dual-threshold consensus (configurable quorum + approval percentage, supporting `+1`, `-1`, vote-flip, and `0` retraction). The instant an entry reaches Canon, it is **permanently locked on-chain**—in-place edits revert automatically.
* **True Interrealm Composability (Proven Live on Testnet):** External Gno realms import `gno.land/r/nym-loreweave001/loreweave` directly to read deep-cloned value copies of Worlds, Entities, Relations, and `IsCanon()` status. We prove this live via `r/nym-loreweave001/loreweave_quests`, an on-chain RPG Quest Board that programmatically rejects any quest referencing non-Canon draft entities.
* **Pure Reusable Graph Library (`p/nym-loreweave001/loreweave`):** Any Gno builder who wants an isolated, AVL-backed knowledge graph inside their own realm can import the pure package and call `loreweave.NewGraph()`.
* **AI Agent (`gnomcp`) & Companion Visualizer Ready:** Deterministic `/json`, `/world/{id}/json`, `/export`, and `/context/{entityID}` routes expose structured on-chain Canon and 1-hop neighborhoods directly via `vm/qrender` for LLM game masters, autonomous agents, and our zero-build static force-directed graph viewer (`viewer/`).

---

## How It Works

Loreweave strictly respects Gno.land's stateless-package vs. stateful-realm architecture while serving humans (`gnoweb` + Adena), external smart contracts (interrealm imports), and AI agents (`vm/qrender`) from a single canonical source of truth:

```text
┌─────────────────────────────────────────────────────────────────────────┐
│                     External Consumers & Interfaces                     │
├───────────────────────────┬──────────────────────────┬──────────────────┤
│  gnoweb + Adena (txlink)  │  AI Agents / gnomcp /    │  Other Gno       │
│  Human Worldbuilders      │  viewer/ (GitHub Pages)  │  Realms & Games  │
└─────────────┬─────────────┴────────────┬─────────────┴────────┬─────────┘
              │ Render() + tx calls      │ vm/qrender (/json,   │ import
              │                          │ /context/{id})       │ r/nym-loreweave001/loreweave
              ▼                          ▼                      ▼
┌─────────────────────────────────────────────────────────────────────────┐
│            gno.land/r/nym-loreweave001/loreweave (Main Realm)           │
│  • Holds singleton global *loreweave.Graph state                        │
│  • cur realm crossing writes: CreateWorld, CreateEntity, UpdateEntity,  │
│    CreateRelation, VoteEntity, VoteRelation                             │
│  • Value-copy read API: GetWorld, GetEntity, GetRelations, IsCanon, ... │
│  • Render(path): 15 Markdown, txlink, JSON, Export & AI Context routes  │
└─────────────────────────────────┬───────────────────────────────────────┘
                                  │ imports pure library
                                  ▼
┌─────────────────────────────────────────────────────────────────────────┐
│           gno.land/p/nym-loreweave001/loreweave (Pure Package)          │
│  • Structs: World, Entity, Relation, ContributorStats, Graph            │
│  • 14 AVL trees with composite keys (zero persistent native Go maps)    │
│  • Quorum + approval ratio Canon engine + permanent Canon lock          │
│  • Pure Markdown, ASCII 1-hop graph, JSON & AI Context renderers        │
└─────────────────────────────────▲───────────────────────────────────────┘
                                  │ (optional: embed independent Graph)
┌─────────────────────────────────┴───────────────────────────────────────┐
│       gno.land/r/nym-loreweave001/loreweave_quests (Consumer Realm)     │
│  • Imports gno.land/r/nym-loreweave001/loreweave directly               │
│  • CreateQuest enforces loreweave.IsCanon(heroID) & IsCanon(placeID)    │
│  • Verifies TypeCharacter + TypePlace + matching WorldID on-chain       │
└─────────────────────────────────────────────────────────────────────────┘
```

### The 5-Step Lifecycle

1. **World Creation (`CreateWorld`):** Any user launches an isolated lore universe (e.g., `aetheria` or `gnome-tavern`) with custom Canon governance thresholds (`CanonQuorum`, default `3`; `CanonApprovalPct`, default `66%`).
2. **Drafting Entities & Linking the Graph (`CreateEntity`, `CreateRelation`):** Contributors add typed entities (`character`, `place`, `event`, `item`, `concept`, `faction`) with normalized tags and connect them via directed, typed relations (`lives_in`, `participated_in`, `owns`, `allied_with`, `located_in`, `member_of`). While in Draft status, creators can refine their entries via `UpdateEntity`.
3. **Community Consensus & Automatic Canon Lock (`VoteEntity`, `VoteRelation`):** Community members click 1-click Adena `txlink` buttons (or use the companion viewer / `gnokey`) to upvote (`+1`), downvote (`-1`), flip, or retract (`0`). The moment dual-criteria consensus is met, `IsCanon` flips to `true` and the entry is permanently locked against in-place modification.
4. **Proof-of-Lore Attribution (`/leaderboard`):** Every entity created, relation linked, Canon promotion achieved, and unique target voted on updates the contributor's on-chain `ContributorStats` and `LoreScore`—with anti-farming protection ensuring vote points are awarded at most once per `(targetID, voter)` pair.
5. **Cross-Realm & AI Consumption (`IsCanon`, `/context/{id}`, `/json`):** Other realms like `loreweave_quests` import `r/nym-loreweave001/loreweave` to gate gameplay on verified Canon entities, while AI agents and the interactive graph viewer pull deterministic JSON and 1-hop context briefs directly via `vm/qrender`.

---

## Key Features

* **Multi-World Namespaces & Rich Pre-Seeded Universes:** Supports unlimited isolated Worlds inside one realm, enforcing strict same-world relation integrity. Shipped pre-seeded on Onyx testnet with **2 vibrant starter worlds**—**Aetheria** (original high-fantasy universe) and **The Gnome Tavern** (Gno.land community & ecosystem lore)—containing **26 entities**, **42 typed relations**, **12 locked Canon entries**, **4 Canon relations**, and **14 open Drafts** ready for visitors and judges to vote into Canon.
* **Quorum + Approval Ratio Canon Engine (with Vote-Flip & Retract):** Replaces naive net-score voting with mathematically deterministic dual-threshold consensus:
  $$\text{TotalVotes} = \text{Upvotes} + \text{Downvotes} \ge \text{CanonQuorum}$$
  $$\left\lfloor \frac{\text{Upvotes} \times 100}{\text{TotalVotes}} \right\rfloor \ge \text{CanonApprovalPct}$$
  Voters can seamlessly flip `+1 ↔ -1` or retract (`0`) without double-counting.
* **Anti-Rug-Pull Canon Immutability:** Creators retain edit permissions (`UpdateEntity`) only while an entity is a Draft. Once `IsCanon == true`, any attempt to edit in place panics/reverts on-chain—protecting downstream games, realms, and readers from post-approval tampering.
* **100% AVL-Backed Storage & $O(\log n + k)$ Graph Adjacency:** Built with **zero persistent native Go `map`s**. All state lives across **14 `*avl.Tree` structures** (`gno.land/p/nt/avl/v0`) using composite keys (`worldID:entityID`, `fromID:relID`, `toID:relID`, `worldID:entityType:entityID`, `tag:entityID`, `targetID:voterAddr`) and zero-padded 6-digit IDs (`ent_000001`, `rel_000001`) so lexicographical order equals chronological order.
* **Proof-of-Lore Leaderboard (`/leaderboard`):** On-chain contribution rankings aligned with Gno.land's Proof of Contribution ethos:
  * **Entity Created:** `+5` points
  * **Relation Linked:** `+3` points
  * **Promoted to Canon:** `+15` points (awarded once upon promotion)
  * **First Vote on Target:** `+1` point (guarded by a dedicated `voteAwarded` AVL tree to prevent toggle-farming)
* **First-Class `gnoweb` UX (15 Routes + 1-Click `txlink`):** Designed natively for Markdown-first `gnoweb` without relying on unsupported HTML forms. Features clickable type filters, world filters, tag chips, paginated tables, inline **ASCII 1-hop relationship trees**, and pre-filled Adena `txlink` buttons (`gno.land/p/moul/txlink/v0`).
* **AI / `gnomcp`-Ready Machine-Readable Exports:** Deterministic `/json`, `/world/{worldID}/json`, `/export` (Markdown Canon book), and `/context/{entityID}` (structured entity + 1-hop Canon neighborhood brief) routes allow LLM game masters, autonomous agents, and external apps to ground outputs in verified on-chain truth.
* **Live Canon-Gated Consumer Realm (`r/nym-loreweave001/loreweave_quests`):** An interactive on-chain RPG Quest Board that imports `r/nym-loreweave001/loreweave` directly, verifying `IsCanon(heroID)`, `IsCanon(placeID)`, `TypeCharacter`, `TypePlace`, and matching `WorldID` before allowing a quest to be posted.
* **Zero-Build Neo-Brutalist Companion Web Viewer (`viewer/`):** Deployed automatically to GitHub Pages with 8 dedicated views (`index`, `graph`, `codex`, `timeline`, `quests`, `leaderboard`, `create`, `how-it-works`), an interactive force-directed knowledge graph, direct `vm/qrender` RPC queries, URL override parameters (`?rpc=...&realm=...&gnoweb=...`), and native **Adena Wallet** transaction signing (`wallet.js`) with `txlink` fallback.

---

## Technology Stack

* **Smart Contracts & On-Chain Runtime:**
  * **Gno `0.9`** on **Gno.land Onyx Testnet (`onyx-1`)** (`https://rpc.onyx.testnets.gno.land:443`)
  * **Interrealm Semantics:** `cur realm` crossing signatures, `cur.Previous().Address()` caller authentication, and deep-cloned value-copy read getters
  * **Standard Gno Packages:** `gno.land/p/nt/avl/v0` (14 AVL trees), `gno.land/p/nt/ufmt/v0`, `gno.land/p/moul/txlink/v0`
* **Testing, Security & DevOps:**
  * **13 Colocated `gno test` Suites** across `graph_test.gno`, `loreweave_test.gno`, and `quests_test.gno` (unit, multi-user crossing, value-copy safety, all 15 `Render()` routes, XSS/Markdown/JSON injection edge cases, and cross-realm Canon gating)
  * **Reproducible One-Command Deploy & Seed Scripts:** `scripts/seed/deploy.ps1`, `scripts/seed/seed_worlds.ps1`, and `scripts/seed/deploy.sh` for 2-minute testnet launches and instant reset recovery
  * **CI/CD:** GitHub Actions (`.github/workflows/pages.yml`) for automated GitHub Pages deployment of `viewer/`
* **Companion Web Viewer & Wallet UX:**
  * **Zero-Build Vanilla HTML5, CSS3 (Neo-Brutalist Design System), and ES6 JavaScript** (`viewer/app.js`, `viewer/wallet.js`, `viewer/styles.css`)
  * **Direct ABCI `vm/qrender` RPC Client** (zero backend server, zero indexer)
  * **Adena Wallet Integration** (`window.adena`) for seamless in-browser signing alongside `gnoweb` `txlink`

---

## Inspiration

Every great fictional universe—from Middle-earth to Star Wars to open-source gaming worlds—thrives when communities can build on shared truth. Yet on the web today, collaborative lore is either trapped inside fragile, ad-riddled wikis or fragmented across Discord threads that vanish within weeks.

When we explored **Gno.land** for the Gnome Tavern Hackathon, we realized Gno's architecture makes something possible that no other smart contract platform can pull off cleanly: **an on-chain knowledge graph that is simultaneously a human-readable wiki (`gnoweb` `Render()`), a composable database for other smart contracts (interrealm imports), a reusable data-structure library (`p/` pure packages), and a deterministic context engine for AI agents (`gnomcp` / `vm/qrender`)**. We didn't need an external backend, a subgraph, or a centralized CMS—the blockchain itself could be the living, permanent lore bible.

---

## What It Does

Loreweave serves four distinct audiences out of the box:

1. **For Worldbuilders & Storytellers:** Launch a new World in one click, draft characters, places, events, items, factions, and concepts, tag them, and weave them together with typed relationships—all directly from `gnoweb` or the interactive web viewer.
2. **For Community Curators:** Browse Draft entities, inspect their 1-hop relationship graph, upvote or downvote via 1-click Adena `txlink` buttons, lock worthy entries permanently into Canon, and climb the Proof-of-Lore `/leaderboard`.
3. **For Gno.land Game & Realm Developers:** Import `gno.land/r/nym-loreweave001/loreweave` to gate in-game quests, characters, or items on `loreweave.IsCanon(id)`, or import `gno.land/p/nym-loreweave001/loreweave` to embed an independent AVL-backed knowledge graph inside your own realm.
4. **For AI Agents & `gnomcp` Builders:** Fetch deterministic JSON (`/json`, `/world/{id}/json`) or 1-hop Canon lore briefs (`/context/{entityID}`) over `vm/qrender` so AI storytellers and RPG game masters stay 100% faithful to community-approved Canon.

---

## How We Built It

Loreweave was engineered across four cohesive layers:

1. **Pure Reusable Graph Engine (`p/nym-loreweave001/loreweave`):**
   * Defined strongly typed data models (`World`, `Entity`, `Relation`, `ContributorStats`) with strict input validation, slug/tag normalization, and cardinality bounds (`types.gno`) to prevent storage bloat.
   * Built `Graph` (`graph.gno`) backed by 14 `*avl.Tree` structures with dedicated `outRels`/`inRels` adjacency indexes, dual-threshold Quorum + Approval Ratio Canon promotion, automatic Canon immutability locks, and anti-farming Proof-of-Lore scoring.
   * Built pure deterministic renderers (`render.gno`, `json.gno`) for Markdown tables, inline ASCII 1-hop relationship trees, Markdown Canon exports, AI `/context` briefs, and properly escaped JSON.
2. **Main Stateful Realm (`r/nym-loreweave001/loreweave`):**
   * Wrapped `lw.NewGraph()` as singleton realm state with Gno 0.9 `cur realm` crossing write functions (`loreweave.gno`).
   * Exposed a complete read-only interrealm API (`api.gno`) returning deep-cloned value copies (`Entity.Clone()`, `[]Relation`, `World`) so external realms can never mutate internal state.
   * Built a 15-route `Render()` router (`render.gno`) with rich navigation, clickable type/world/tag filters, pagination, and 1-click Adena `txlink` buttons.
3. **Live Consumer Demo Realm (`r/nym-loreweave001/loreweave_quests`):**
   * Built an on-chain RPG Quest Board (`quests.gno`, `render.gno`) that imports `r/nym-loreweave001/loreweave` directly and enforces `loreweave.IsCanon(heroID)` and `loreweave.IsCanon(placeID)` plus entity-type and same-world checks on-chain.
4. **Companion Viewer & Reproducible Seeding (`viewer/`, `scripts/seed/`):**
   * Built an 8-page static neo-brutalist web interface with a live force-directed knowledge graph, Adena wallet signing (`wallet.js`), and `vm/qrender` integration (`app.js`).
   * Authored reproducible PowerShell and Bash scripts to deploy all 3 packages/realms in dependency order and seed both starter worlds + 3 live Canon-gated quests in under 2 minutes.

---

## Challenges We Ran Into

1. **Respecting Gno's Strict `p/` vs. `r/` Package Boundary:**  
   In Gno.land, pure packages (`gno.land/p/...`) are stateless and cannot import realms (`gno.land/r/...`). Designing a clean developer story required separating stateless graph algorithms, AVL storage structures, and render helpers into `p/nym-loreweave001/loreweave` while exposing live shared state and value-copy read getters from `r/nym-loreweave001/loreweave`.
2. **Zero Persistent Go `map`s & Efficient Graph Queries in AVL Trees:**  
   Because native Go `map`s have non-deterministic iteration order and are discouraged for persistent Gno state, every collection—including multi-tag indexes, world-scoped type filters, incoming/outgoing graph adjacency, and per-voter ballots—had to be modeled using composite-key `*avl.Tree` range scans and zero-padded IDs (`ent_000001`). Re-indexing tags cleanly during `UpdateEntity` without leaving orphan keys required careful diffing and unit testing.
3. **Gno `0.9` Interrealm Semantics (`cur realm` & `cur.Previous()`):**  
   Transitioning to modern Gno `0.9` crossing semantics meant authenticating immediate callers via `cur.Previous().Address()` while still supporting same-package unit tests (where the test frame shares the realm's `PkgPath`) via a guarded fallback helper (`callerAddr(cur)`).
4. **Designing Rich UX Without Client-Side HTML Forms in `gnoweb`:**  
   Since `gnoweb` renders sanitized Markdown without interactive JS `<form>` elements, we designed an ergonomic pure-Markdown navigation system using clickable type/world filter bars, clickable `#tag` chips, power-user `/search?q=...` URLs, inline ASCII 1-hop graphs, and pre-filled Adena `txlink` buttons—and paired it with our optional static `viewer/` for visual force-graph exploration.
5. **Preventing Vote-Farming & Markdown/JSON Injection:**  
   A naive voting system would let users toggle `+1 → 0 → +1` repeatedly to inflate their `LoreScore`, or inject raw Markdown links/HTML or broken JSON quotes into descriptions. We solved both with a dedicated `voteAwarded` AVL guard tree and strict `EscapeMD`, `EscapeMDBlock`, and JSON escaping helpers verified by dedicated security audit tests.

---

## Accomplishments That We're Proud Of

* **100% Live on Gno.land Onyx Testnet (`onyx-1`):** All three modules—`p/nym-loreweave001/loreweave`, `r/nym-loreweave001/loreweave`, and `r/nym-loreweave001/loreweave_quests`—are deployed, verified, and live on-chain.
* **Richly Pre-Seeded Multi-World Ecosystem:** Judges and visitors land on a living universe—**2 Worlds** (`Aetheria` & `The Gnome Tavern`), **26+ Entities**, **42 Typed Relations**, **12 Locked Canon Entries**, **14 Open Drafts**, and **3 Live Canon-Gated Quests**—rather than an empty demo.
* **End-to-End Proven Interrealm Composability:** `loreweave_quests` demonstrates live on-chain Canon enforcement against `r/nym-loreweave001/loreweave`, proving Loreweave works as real infrastructure for games and dApps.
* **13 Passing Colocated Test Suites:** Thorough coverage across pure graph logic, security edge cases, multi-user `cur realm` crossing, value-copy isolation, all 15 `Render()` routes, XSS/escaping, and cross-realm Canon gating.
* **Dual-Interface Polish (`gnoweb` + Static Force-Graph Viewer):** Usable 100% natively in `gnoweb` with zero backend, while also offering a hosted GitHub Pages neo-brutalist interactive graph viewer with Adena wallet support.
* **Testnet-Reset Proof:** One-command deployment and world-seeding scripts (`scripts/seed/`) rebuild the entire ecosystem in under 2 minutes.

---

## What We Learnt

* **Gno's `Render()` + `txlink` Is a Full-Stack Application Layer:** Building Loreweave showed how expressive pure on-chain Markdown applications can be when paired with composite AVL indexes, clickable filter routes, and Adena `txlink` actions—eliminating the need for centralized servers entirely.
* **Value-Copy Discipline Is Essential for Interrealm Security:** Returning raw internal pointers from a public realm API would allow external realms to silently corrupt shared state. Enforcing deep-cloned value copies (`Entity.Clone()`) on every public getter keeps interrealm composability safe by construction.
* **Machine-Readable Routes Unlock AI Composability for Free:** Adding deterministic `/json` and `/context/{entityID}` routes took minimal extra code inside the pure library, yet immediately unlocked both our interactive visual graph viewer and AI/`gnomcp` agent workflows without a single off-chain indexer.

---

## What's Next

1. **Branching & Alternative Timelines:** Allow communities to fork a World's Canon into parallel timelines ("What If?" multiverse branches) while preserving a shared immutable genesis history.
2. **Superseding Canon Revisions:** Introduce formal community revision proposals so locked Canon entities can evolve over time through an auditable, versioned chain of consensus without ever mutating historical records in place.
3. **Reputation-Weighted Canon Governance:** Integrate Proof-of-Lore `LoreScore` (and ecosystem reputation modules) to support optional weighted voting tiers per World.
4. **First-Class `gnomcp` AI Storyteller & Game Master Templates:** Ship ready-to-use MCP workflows that query Loreweave's `/context/{entityID}` route to power Canon-faithful NPCs, dungeon masters, and automated lore checks.
5. **Ecosystem & Game Integrations:** Partner with Gno.land game builders, DAOs, and community realms to adopt `p/nym-loreweave001/loreweave` and `r/nym-loreweave001/loreweave` as shared worldbuilding infrastructure.

---

## Verified On-Chain Deployments & Live Proof

| Component | Package / Realm Path | Network & Height | Live Link |
| :--- | :--- | :--- | :--- |
| **Pure Graph Library** | `gno.land/p/nym-loreweave001/loreweave` | Onyx (`onyx-1`) · Height `1721334` | [View on gnoweb](https://onyx.testnets.gno.land/p/nym-loreweave001/loreweave) |
| **Main Canon Realm** | `gno.land/r/nym-loreweave001/loreweave` | Onyx (`onyx-1`) · Height `1721345` | [Open in gnoweb](https://onyx.testnets.gno.land/r/nym-loreweave001/loreweave) |
| **Consumer Demo Realm** | `gno.land/r/nym-loreweave001/loreweave_quests` | Onyx (`onyx-1`) · Live | [Open Quest Board](https://onyx.testnets.gno.land/r/nym-loreweave001/loreweave_quests) |
| **Namespace Registration** | `nym-loreweave001` (`g1gd2ucjtjwj9du7lfl04ja9fzt9cjqylqf92ch9`) | Onyx (`onyx-1`) · Tx `ba4502f1…0efb` | Verified on `onyx-1` |

### Live Interactive Endpoints
* **Official Canon Registry:** [onyx.testnets.gno.land/r/nym-loreweave001/loreweave:canon](https://onyx.testnets.gno.land/r/nym-loreweave001/loreweave:canon)
* **Proof-of-Lore Leaderboard:** [onyx.testnets.gno.land/r/nym-loreweave001/loreweave:leaderboard](https://onyx.testnets.gno.land/r/nym-loreweave001/loreweave:leaderboard)
* **Chronological Timeline:** [onyx.testnets.gno.land/r/nym-loreweave001/loreweave:timeline](https://onyx.testnets.gno.land/r/nym-loreweave001/loreweave:timeline)
* **Deterministic JSON Feed:** [onyx.testnets.gno.land/r/nym-loreweave001/loreweave:json](https://onyx.testnets.gno.land/r/nym-loreweave001/loreweave:json)
* **AI / `gnomcp` Context Sample:** [onyx.testnets.gno.land/r/nym-loreweave001/loreweave:context/ent_000001](https://onyx.testnets.gno.land/r/nym-loreweave001/loreweave:context/ent_000001)
* **Interactive Web Viewer (GitHub Pages):** [https://bobo2005.github.io/loreweave/](https://bobo2005.github.io/loreweave/)
* **GitHub Repository:** [https://github.com/Bobo2005/loreweave](https://github.com/Bobo2005/loreweave)
