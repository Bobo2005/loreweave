# Loreweave — 20-Phase Master Prompt Playbook

Execute these **20 sequential prompts** one at a time. Each prompt is scoped so that you (or your AI coding assistant) can implement, test, and verify a clean slice without breaking previous work.

**Golden Rule Before Every Prompt:** Always reference `docs/memory.md` and `docs/hackathon-skill.md` so no Gno invariants (no persistent `map`s, `cur realm`/`crossing()`, no `"Gno"` prefix, value-copy getters, Canon lock) are ever violated.

---

## Phase 1 — Toolchain, Testnet Verification & Repo Scaffold
> **Prompt 1:**
> Read `docs/memory.md`, `docs/architecture.md`, and `docs/hackathon-skill.md`. Help me verify my local Gno.land development environment (`gno`, `gnodev`, `gnokey`), look up the current active Gno.land testnet Chain ID, RPC URL, and `gnoweb` URL from https://docs.gno.land/resources/gnoland-networks, and confirm the exact import paths used on that testnet (`gno.land/p/nt/avl/v0`, `gno.land/p/nt/ufmt/v0`, `gno.land/p/moul/txlink`, and `chain/runtime` vs `std`). Update Section 4 of `docs/memory.md` with the verified values and scaffold the directory structure (`p/<user>/loreweave`, `r/<user>/loreweave`, `r/<user>/loreweave_quests`, `scripts/seed`, `viewer`) with valid `gnomod.toml` files using my namespace `<user>` (ensure zero `"gno"` prefix).

**Verification:** `gnomod.toml` exists in all 3 Gno packages and `docs/memory.md` has verified testnet details.

---

## Phase 2 — Pure Library Types, Constants & Validation (`p/<user>/loreweave/types.gno`)
> **Prompt 2:**
> Using `docs/architecture.md` and `docs/memory.md`, implement `p/<user>/loreweave/types.gno`. Define the `World`, `Entity`, `Relation`, and `ContributorStats` structs, entity type constants (`character`, `place`, `event`, `item`, `concept`, `faction`), Canon defaults (`DefaultQuorum = 3`, `DefaultApprovalPct = 66`), input length/count limits, tag normalization helpers (lowercase, trimmed, deduplicated), and validation helper functions. Ensure clean, idiomatic Gno code with zero external bloat.

**Verification:** `gno test ./p/<user>/loreweave/...` compiles cleanly.

---

## Phase 3 — AVL-Backed Graph Core & World/Entity CRUD (`p/<user>/loreweave/graph.gno`)
> **Prompt 3:**
> Implement the core `Graph` struct and constructor `NewGraph()` in `p/<user>/loreweave/graph.gno` using 100% `*avl.Tree` storage (ZERO native Go `map`s): `worlds`, `entities`, `relations`, `contributors`, `byWorld`, `relByWorld`, `outRels`, `inRels`, `byType`, `byWorldType`, `byTag`, `byCreator`, and `votes`. Implement zero-padded sequential ID generators (`ent_000001`, `rel_000001`), `CreateWorld`, `CreateEntity`, and `UpdateEntity` with the **Anti-Rug-Pull Canon Lock** (creators can only edit their own entities when `IsCanon == false`, and updating tags cleanly removes stale `byTag` keys before inserting new ones). Return safe value copies from getters.

**Verification:** `gno test ./p/<user>/loreweave/...` compiles with zero warnings.

---

## Phase 4 — Adjacency-Indexed Relations (`p/<user>/loreweave/graph.gno`)
> **Prompt 4:**
> Add `CreateRelation`, `GetRelation`, `GetOutgoingRelations`, `GetIncomingRelations`, and `GetRelations` to `p/<user>/loreweave/graph.gno`. Validate that `fromID` and `toID` both exist, are distinct, and belong to the same `WorldID`. Index every relation in `relations`, `relByWorld`, `outRels` (`fromID:relID`), and `inRels` (`toID:relID`) so relation lookups run in `O(log R + k)` via prefix iteration without scanning all relations. Update `world.RelationCount` and the creator's `ContributorStats`.

**Verification:** `gno test ./p/<user>/loreweave/...` compiles cleanly.

---

## Phase 5 — Quorum + Ratio Canon Voting & Proof-of-Lore Scoring (`p/<user>/loreweave/graph.gno`)
> **Prompt 5:**
> Implement `VoteEntity` and `VoteRelation` in `p/<user>/loreweave/graph.gno` supporting `vote ∈ {-1, 0, +1}` (upvote, downvote, flip, and retract) using the `votes` AVL tree (`targetID:voterAddr`). Ensure vote flips cleanly adjust `Upvotes`, `Downvotes`, and `Score` with zero double-counting. Implement automatic Canon promotion when `(Upvotes + Downvotes) >= world.CanonQuorum && (Upvotes * 100) / total >= world.CanonApprovalPct`. Award `ContributorStats.LoreScore` (`+5` entity, `+3` relation, `+15` Canon promotion to creator, `+1` vote cast — awarded only on a voter's first vote on a target to prevent flip-farming). Implement `GetLeaderboard(limit int) []ContributorStats` sorted deterministically by `LoreScore` descending.

**Verification:** Write and run initial tests confirming vote-flip, Canon promotion, and anti-farming scoring.

---

## Phase 6 — Paginated Query & Search Helpers (`p/<user>/loreweave/graph.gno`)
> **Prompt 6:**
> Add clean, paginated query helpers to `p/<user>/loreweave/graph.gno`: `ListWorlds()`, `ListEntitiesByWorld(worldID, page, pageSize)`, `ListLatestEntities(page, pageSize)` (using `ReverseIterate`), `ListByType(worldID, entityType, page, pageSize)`, `ListByTag(tag, page, pageSize)`, `ListCanon(worldID, page, pageSize)`, `ListTimeline(worldID, page, pageSize)`, and `SearchEntities(query, page, pageSize)` (case-insensitive substring match on name, description, and tags). Every helper must return deterministic slices and total counts for pagination links.

**Verification:** `gno test ./p/<user>/loreweave/...` passes cleanly.

---

## Phase 7 — Deterministic JSON & AI `/context` Builders (`p/<user>/loreweave/json.gno` & `render.gno`)
> **Prompt 7:**
> Implement `p/<user>/loreweave/json.gno` with strict JSON string escaping (`"`, `\`, `\n`, `\r`, `\t`, control chars) and deterministic serializers `ExportJSON()` and `ExportWorldJSON(worldID)` outputting `{"worlds":[...],"entities":[...],"relations":[...]}`. Then implement `p/<user>/loreweave/render.gno` with pure formatting helpers: Markdown escaping (preventing broken tables/links), Canon/Type badges, an **inline ASCII 1-hop relationship tree** for an entity, `FormatAIContext(entityID)` (structured `gnomcp`/AI lore brief with the entity + its 1-hop Canon neighborhood), and `ExportMarkdownCanon(worldID)`.

**Verification:** `gno test ./p/<user>/loreweave/...` compiles cleanly.

---

## Phase 8 — Comprehensive Pure Library Unit Tests (`p/<user>/loreweave/graph_test.gno`)
> **Prompt 8:**
> Write a thorough, colocated unit test suite in `p/<user>/loreweave/graph_test.gno` covering: World creation & defaults, Entity CRUD & length validation, tag normalization & tag re-indexing on `UpdateEntity`, Relation creation & `outRels`/`inRels` lookups, cross-world relation rejection, Vote `+1`/`-1`/`0` flip & retract math, Quorum + 66% Approval Canon promotion, **Canon immutability panic** on `UpdateEntity`, `LoreScore` leaderboard ordering & anti-vote-flip farming, pagination boundaries, JSON escaping with quotes/newlines, and `FormatAIContext`. Run `gno test -v ./p/<user>/loreweave/...` and fix any issues until 100% pass.

**Verification:** `gno test -v ./p/<user>/loreweave/...` — all tests PASS.

---

## Phase 9 — Main Stateful Realm & Public Value-Copy API (`r/<user>/loreweave/loreweave.gno` & `api.gno`)
> **Prompt 9:**
> Implement `r/<user>/loreweave/loreweave.gno` holding the singleton `var graph = loreweave.NewGraph()` and modern Gno `cur realm` / `crossing()` write entrypoints: `CreateWorld`, `CreateEntity`, `UpdateEntity`, `CreateRelation`, `VoteEntity`, and `VoteRelation` using `runtime.PreviousRealm().Address()` for caller attribution. Then implement `r/<user>/loreweave/api.gno` exposing read-only public API functions for other realms (`GetWorld`, `GetEntity`, `GetRelation`, `GetRelations`, `GetIncomingRelations`, `GetOutgoingRelations`, `IsCanon`, `IsRelationCanon`, `GetContributorStats`) returning **value copies** so external realms cannot mutate Loreweave's internal state.

**Verification:** `gno test ./r/<user>/loreweave/...` compiles cleanly.

---

## Phase 10 — `Render()` Router Core, Navigation & `txlink` UX (`r/<user>/loreweave/render.gno`)
> **Prompt 10:**
> Implement `r/<user>/loreweave/render.gno` with a clean top navigation bar (`Home | Worlds | Canon | Timeline | Leaderboard | Create`) and polished Markdown routes using `gno.land/p/moul/txlink` for 1-click Adena wallet actions:
> - `/` (Homepage: featured Worlds, Top Canon, Latest Entities, clickable Type filters, `txlink` Create World/Entity buttons)
> - `/world/{worldID}` (World dashboard with stats, Quorum rules, Canon & Latest lists, world-scoped Type filters)
> - `/entity/{id}` (Entity detail page: Type + Canon/Locked badges, `+up / -down` score, description, clickable `/tag/{tag}` chips, inline ASCII 1-hop relationship tree, incoming & outgoing relation tables, 1-click `txlink` Upvote / Downvote / Link buttons, and link to `/context/{id}`)

**Verification:** Launch `gnodev` locally and visually inspect `/`, `/world/{id}`, and `/entity/{id}` in the browser.

---

## Phase 11 — Complete Secondary Routes, Leaderboard & Machine-Readable Endpoints (`r/<user>/loreweave/render.gno`)
> **Prompt 11:**
> Complete all remaining routes in `r/<user>/loreweave/render.gno` with pagination (`?page=N`) and graceful 404/empty-state handling (zero panics on malformed paths):
> - `/type/{type}` and `/tag/{tag}`
> - `/timeline` (chronological `event` entities)
> - `/canon` (Canon-only registry)
> - `/leaderboard` (Proof-of-Lore contributor table ranked by `LoreScore`)
> - `/create` (guided `txlink` Adena buttons + copyable `gnokey` CLI templates)
> - `/json` and `/world/{worldID}/json` (deterministic JSON output)
> - `/context/{entityID}` (AI / `gnomcp` structured lore brief)
> - `/export` (clean Markdown Canon lorebook)
> - `/search?q=...` (power-user direct-URL search)

**Verification:** Test every single route in `gnodev` and verify valid JSON on `/json`.

---

## Phase 12 — Main Realm & Crossing Test Suite (`r/<user>/loreweave/loreweave_test.gno`)
> **Prompt 12:**
> Write colocated tests in `r/<user>/loreweave/loreweave_test.gno` testing multi-user `crossing()` transactions (using Gno test caller switching), Canon promotion across 3 distinct addresses, Canon lock panic on edit, value-copy safety of `api.gno` getters, and rendering output assertions for every `Render()` route (including `/json`, `/context/{id}`, `/leaderboard`, `/search?q=...`, and invalid routes). Run `gno test -v ./p/... ./r/<user>/loreweave/...` and fix all failures.

**Verification:** `gno test -v ./p/... ./r/<user>/loreweave/...` — 100% PASS.

---

## Phase 13 — Early Testnet Deployment (v0.1 Sanity Check)
> **Prompt 13:**
> Deploy `p/<user>/loreweave` and `r/<user>/loreweave` to the official Gno.land testnet using `gnokey maketx addpkg` and verify live rendering in testnet `gnoweb` and Adena wallet `txlink` invocation. Record the deployed URLs and any gas/testnet notes in `docs/memory.md`. Fix any testnet compatibility quirks immediately before building the consumer realm.

**Verification:** Live testnet `gnoweb` URL loads cleanly and a test `CreateWorld` + `CreateEntity` call succeeds on testnet.

---

## Phase 14 — Live Consumer Demo Realm (`r/<user>/loreweave_quests`)
> **Prompt 14:**
> Implement `r/<user>/loreweave_quests/quests.gno`, `render.gno`, and `quests_test.gno` importing `gno.land/r/<user>/loreweave` directly. Build a clean, fun Canon-gated RPG Quest Board:
> - `CreateQuest(cur realm, title, description, heroID, placeID string)` — MUST verify `loreweave.IsCanon(heroID)` and `loreweave.IsCanon(placeID)` (panicking with a clear message if either is not yet Canon) and read their names/world via `loreweave.GetEntity(...)`.
> - `CompleteQuest(cur realm, questID, outcomeNote string)` — records quest completion.
> - `Render(path string)` — displays active & completed quests with clickable links directly to the Canon hero and place on `r/<user>/loreweave`, plus `txlink` buttons.
> - `quests_test.gno` — proves non-Canon entities fail `CreateQuest` and succeed immediately after being voted Canon on `r/<user>/loreweave`.

**Verification:** `gno test -v ./...` passes across all 3 packages/realms, and `r/<user>/loreweave_quests` works in `gnodev`.

---

## Phase 15 — Reproducible Deploy & Rich World Seeding Scripts (`scripts/seed/`)
> **Prompt 15:**
> Create two reproducible, one-command scripts in `scripts/seed/`:
> 1. `deploy.sh` (and/or `deploy.ps1` for Windows PowerShell) — deploys `p/<user>/loreweave`, `r/<user>/loreweave`, and `r/<user>/loreweave_quests` in strict dependency order to the configured testnet.
> 2. `seed_worlds.sh` (and/or `seed_worlds.ps1`) — seeds **2 rich, cohesive worlds**:
>    - **World 1: `aetheria` (Aetheria)** — 12–15 interconnected entities (characters, places, events, items, factions) and 20+ typed relations.
>    - **World 2: `gnome-tavern` (The Gnome Tavern — Ecosystem Lore)** — 12–15 interconnected entities celebrating Gno.land builders, tools, and milestones, and 20+ typed relations.
>    - Votes key entities into **Canon** (so both worlds show locked Canon badges + active Proof-of-Lore leaderboard) and creates 2–3 live quests on `r/<user>/loreweave_quests`.
> Ensure scripts are cleanly parameterized so we can recover from any testnet reset in under 2 minutes.

**Verification:** Run deploy + seed against testnet (or clean `gnodev`) and confirm 25+ entities, 40+ relations, Canon badges, leaderboard, and live quests all render beautifully.

---

## Phase 16 — Interactive Visual Force-Graph Viewer (`viewer/index.html`)
> **Prompt 16:**
> Build a sleek, self-contained static `viewer/index.html` (zero build step) that queries the Gno.land testnet RPC `vm/qrender` endpoint for `gno.land/r/<user>/loreweave:json` (and world-scoped JSON), Base64-decodes the response, and renders an interactive force-directed knowledge graph (using D3.js or ForceGraph via CDN):
> - Nodes color-coded by entity type (`character`, `place`, `event`, `item`, `concept`, `faction`) with a distinct **gold halo/badge** for `IsCanon == true` nodes.
> - Directed labeled edges showing `RelationType`.
> - World switcher dropdown (`All Worlds`, `Aetheria`, `The Gnome Tavern`), search/filter box, and a slide-out node inspector panel showing full description, score, tags, and direct links to the `gnoweb` entity page and `/context/{id}`.
> - Graceful fallback/error banner if RPC is unreachable, plus a configurable RPC URL parameter for local `gnodev` testing.

**Verification:** Open `viewer/index.html` pointed at live testnet RPC (and `gnodev`) and confirm smooth interactive graph rendering with clickable nodes and links.

---

## Phase 17 — Security Audit, Edge-Case Hardening & UX Polish
> **Prompt 17:**
> Perform a strict security, gas, and UX audit across `p/<user>/loreweave`, `r/<user>/loreweave`, `r/<user>/loreweave_quests`, and `viewer/index.html`:
> 1. Check all exported functions for input bounds, empty strings, invalid IDs, and unauthorized edits.
> 2. Verify zero persistent Go `map`s remain anywhere in state.
> 3. Verify Markdown/JSON escaping against special characters (`|`, `"`, `\`, `<script>`, newlines).
> 4. Check every `Render()` route on desktop and mobile widths in `gnoweb` for readability, broken links, and pagination edge cases (`page=0`, `page=999`).
> 5. Confirm zero `"Gno"` prefix appears in project name, repo name, realm paths, or branding.
> Add regression tests for any edge case discovered and re-run `gno test -v ./...`.

**Verification:** `gno test -v ./...` passes 100%, zero audit blockers remain.

---

## Phase 18 — Final Testnet Redeploy, Seeding & Viewer Hosting
> **Prompt 18:**
> Run the final clean deployment of `p/<user>/loreweave`, `r/<user>/loreweave`, and `r/<user>/loreweave_quests` to the official Gno.land testnet using `scripts/seed/deploy.*` and populate both worlds + quests using `scripts/seed/seed_worlds.*`. Host `viewer/index.html` (e.g. GitHub Pages) pointed at the live testnet RPC. Manually click through every live `gnoweb` route, test a live Adena wallet `txlink` transaction, verify `/json`, `/context/{id}`, `/leaderboard`, and `r/<user>/loreweave_quests`, and record all final live URLs in `docs/memory.md`.

**Verification:** All live testnet URLs and hosted viewer URL load cleanly and work end-to-end.

---

## Phase 19 — Standout README & Demo Video Script
> **Prompt 19:**
> Write a flagship root `README.md` tailored for Gnome Tavern Hackathon judges:
> - Concise hook + live testnet links (`r/<user>/loreweave`, `r/<user>/loreweave_quests`, `p/<user>/loreweave`, and hosted `viewer/index.html`) + embedded screenshots
> - Clear architecture diagram (pure library + stateful realm + consumer realm + visual viewer)
> - **"Import Loreweave in 5 Lines of Gno"** guide (both Option A: reading live Canon from `r/<user>/loreweave` and Option B: embedding `p/<user>/loreweave`)
> - AI / `gnomcp` integration snippet showing `/context/{entityID}` and `/json`
> - Local `gnodev` quickstart & `gno test` instructions
> Then draft a tight **2.5-to-3.5-minute Demo Video Script** with exact screen cues showing: (1) `gnoweb` tour of Aetheria & Gnome Tavern Lore, (2) live Adena `txlink` flow creating an entity → linking → voting it into locked Canon, (3) `r/<user>/loreweave_quests` rejecting a non-Canon hero and accepting it once Canon, (4) `/leaderboard` & `/context/{id}`, and (5) the interactive force-graph in `viewer/index.html`.

**Verification:** `README.md` has zero broken links, accurate code snippets, and a recorded, crisp demo video.

---

## Phase 20 — Final Submission Verification & Post-Hackathon Retention Launch
> **Prompt 20:**
> Walk through `docs/TODO.md` and the Gnome Tavern Hackathon submission checklist item by item:
> 1. Confirm public GitHub repo (no `"gno-"` prefix), clean commit history, and passing `gno test -v ./...`.
> 2. Confirm all live testnet deployment links are up and responsive.
> 3. Confirm README, demo video, and short DoraHacks project description are polished and accurate.
> 4. Submit on DoraHacks **before December 17 night** (well ahead of the Dec 18 01:00 UTC deadline).
> 5. Draft the launch post for `#gnome-tavern-hackathon` on Gno.land Discord and X inviting builders to add themselves to **The Gnome Tavern Lore** world and import `p/<user>/loreweave` to kick off Month 1 of the Builder Retention Prize!

**Verification:** DoraHacks submission confirmed + community launch post ready.
