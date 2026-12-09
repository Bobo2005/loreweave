# Loreweave — Engineering TODO Checklist

Track progress across all 4 workstreams. Check off items only after verifying with `gno test` or live `gnodev` / testnet inspection.

---

## Phase A: Toolchain & Namespace Setup (Day 1)
- [x] Install/verify Go, `gno`, `gnodev`, and `gnokey` binaries
- [x] Confirm active Gno.land testnet Chain ID, RPC endpoint, and `gnoweb` URL from https://docs.gno.land/resources/gnoland-networks
- [x] Request testnet GNOT from https://faucet.gno.land
- [x] Register Gno namespace / user handle (verify no `"Gno"` prefix)
- [ ] Create public GitHub repo `loreweave` (no `"gno-"` prefix)
- [x] Verify exact import paths (`gno.land/p/nt/avl/v0`, `gno.land/p/nt/ufmt/v0`, `gno.land/p/moul/txlink`, `chain/runtime`) on active testnet and record them in `docs/memory.md`

---

## Phase B: Pure Library — `p/<user>/loreweave` (Days 1–2)
- [x] Initialize `p/<user>/loreweave/gnomod.toml` (`module = "gno.land/p/<user>/loreweave"`, `gno = "0.9"`)
- [x] Write `types.gno`: `World`, `Entity`, `Relation`, `ContributorStats`, entity type constants, length/tag limits
- [x] Write `graph.gno` — `NewGraph()` with all `avl.Tree` stores (zero persistent Go `map`s):
  - [x] `worlds`, `entities`, `relations`, `contributors`
  - [x] `byWorld`, `relByWorld`, `outRels`, `inRels`, `byType`, `byWorldType`, `byTag`, `byCreator`, `votes`
- [x] Implement `CreateWorld`, `CreateEntity`, `UpdateEntity` (with **Anti-Rug-Pull Canon Lock** rejecting edits when `IsCanon == true`)
- [x] Implement `CreateRelation` (validating both entities exist in the same world + indexing `outRels` & `inRels`)
- [x] Implement `VoteEntity` & `VoteRelation`:
  - [x] `+1` / `-1` / `0` (retract) with vote-flip handling and zero double-counting
  - [x] Quorum + Approval Ratio check (`totalVotes >= quorum && approval >= approvalPct`)
  - [x] Automatic `IsCanon = true` promotion + `CanonCount` & `LoreScore` attribution (anti-farming: vote score awarded once per voter/target)
- [x] Implement query helpers: `GetWorld`, `GetEntity`, `GetRelation`, `GetRelations`, `GetIncomingRelations`, `GetOutgoingRelations`, `ListWorlds`, `ListEntitiesByWorld`, `ListByType`, `ListByTag`, `ListCanon`, `ListTimeline`, `SearchEntities`, `GetLeaderboard`
- [x] Write `json.gno`: deterministic, safe JSON escaping & serialization (`ExportJSON`, `ExportWorldJSON`)
- [x] Write `render.gno`: pure Markdown formatters, ASCII 1-hop relationship tree, `/context/{entityID}` AI brief builder, pagination helper
- [x] Write `graph_test.gno`: unit tests covering CRUD, adjacency indexes, vote-flip/retract, Canon promotion, Canon immutability panic, tag updates, leaderboard scoring, JSON escaping, and pagination
- [x] Verify `gno test ./p/...` passes 100%

---

## Phase C: Main Stateful Realm — `r/<user>/loreweave` (Days 3–4)
- [x] Initialize `r/<user>/loreweave/gnomod.toml`
- [x] Write `loreweave.gno`:
  - [x] Singleton `var graph = loreweave.NewGraph()`
  - [x] Modern `cur realm` / `crossing()` write entrypoints (`CreateWorld`, `CreateEntity`, `UpdateEntity`, `CreateRelation`, `VoteEntity`, `VoteRelation`)
  - [x] Caller attribution via `runtime.PreviousRealm().Address()`
- [x] Write `api.gno`:
  - [x] Public read functions returning **value copies** (never raw mutable pointers): `GetWorld`, `GetEntity`, `GetRelations`, `GetIncomingRelations`, `GetOutgoingRelations`, `IsCanon`, `IsRelationCanon`, `GetContributorStats`
- [x] Write `render.gno`:
  - [x] Consistent top navigation bar across all pages
  - [x] `/` (Homepage with featured Worlds, top Canon, latest entities, clickable type filters, `txlink` Create buttons)
  - [x] `/world/{worldID}` (World dashboard)
  - [x] `/entity/{id}` (Entity detail + badges + clickable tag chips + inline ASCII 1-hop graph + incoming/outgoing relations + `txlink` Upvote/Downvote/Link buttons + `/context/{id}` link)
  - [x] `/type/{type}` and `/tag/{tag}` (clickable filtered lists with `?page=N`)
  - [x] `/timeline`, `/canon`, `/leaderboard`, `/create`
  - [x] `/json`, `/world/{worldID}/json`, `/context/{entityID}`, `/export`, `/search?q=...`
- [x] Write `loreweave_test.gno` testing crossing calls, multi-address voting, Canon lock, value-copy safety, and every `Render()` route
- [ ] Run locally in `gnodev` and inspect every route in browser
- [x] Deploy v0.1 (`p/<user>/loreweave` + `r/<user>/loreweave`) to official Gno.land testnet and verify `gnoweb` + Adena `txlink` flow

---

## Phase D: Live Consumer Demo Realm — `r/<user>/loreweave_quests` (Day 5)
- [x] Initialize `r/<user>/loreweave_quests/gnomod.toml`
- [x] Write `quests.gno` importing `gno.land/r/<user>/loreweave`:
  - [x] `CreateQuest(cur realm, title, desc, heroID, placeID)` — MUST reject non-Canon `heroID` or `placeID` via `loreweave.IsCanon(...)`
  - [x] `CompleteQuest(cur realm, questID, outcomeNote)`
- [x] Write `render.gno` showing active/completed quests with clickable links back to Loreweave Canon entities + `txlink` buttons
- [x] Write `quests_test.gno` verifying:
  - [x] Non-Canon entity fails `CreateQuest`
  - [x] Once voted Canon on `r/<user>/loreweave`, `CreateQuest` succeeds
- [x] Deploy `r/<user>/loreweave_quests` to official testnet and test live

---

## Phase E: Seeding & Visual Graph Companion (Days 6–7)
- [x] Write `scripts/seed/deploy.sh` (one-command deploy in dependency order: `p/loreweave` → `r/loreweave` → `r/loreweave_quests`)
- [x] Write `scripts/seed/seed_worlds.sh` populating:
  - [x] **World 1: Aetheria** (12–15 interconnected entities, 20+ relations, multiple Canon entities & events)
  - [x] **World 2: The Gnome Tavern (Ecosystem Lore)** (12–15 interconnected entities, 20+ relations, multiple Canon entities & events)
  - [x] 2–3 live sample quests on `r/<user>/loreweave_quests`
- [x] Run seeding script on official testnet and verify all pages look rich & populated
- [x] Build `viewer/index.html`:
  - [x] Queries testnet RPC `vm/qrender` for `/json` or `/world/{id}/json`
  - [x] Renders interactive force-directed graph (color by type, gold halo for Canon, directed relation labels, node detail panel, world switcher, links to `gnoweb`)
  - [ ] Host on GitHub Pages (or clean static link) for judges & demo video

---

## Phase F: Polish, Documentation, Demo Video & Submission (Days 8–10)
- [x] Edge-case & security audit (malformed paths, empty worlds, XSS/Markdown injection escaping, JSON escaping, gas bounds, pagination)
- [ ] Write comprehensive root `README.md` (vision, architecture diagram, live testnet links, `viewer/index.html` link, 5-line Gno import guide, `gnomcp` `/context` example, local `gnodev` instructions)
- [ ] Script & record 2–4 minute demo video:
  - [ ] Hook + `gnoweb` walkthrough of Aetheria & Gnome Tavern Lore
  - [ ] Live Adena wallet transaction via `txlink`: create entity → link relation → vote into Canon (watch it lock!)
  - [ ] Live cross-realm proof: `loreweave_quests` rejects non-Canon, accepts Canon
  - [ ] Show `/leaderboard`, `/context/{id}` AI brief, and interactive visual graph in `viewer/index.html`
- [ ] Final check of all hackathon rules (no `"Gno"` prefix, public repo, live testnet links, README, demo video, short description)
- [ ] Submit on DoraHacks before December 17 night (ahead of Dec 18 01:00 UTC deadline)
