# Loreweave — Master Project Plan

**Hackathon:** Gno.land Gnome Tavern Hackathon (DoraHacks)  
**Start Date:** December 7, 2026  
**Submission Deadline:** December 18, 2026 at 01:00 UTC (**10.5 days remaining**)  
**Judging Period:** December 18 – 21, 2026  
**Winners Announced:** December 21, 2026 (KYC deadline: December 22, 2026; Payout: Dec 23–24, 2026)  
**Project Name:** **Loreweave** (verified compliant: no `"Gno"` prefix)

---

## 1. Strategic Objective

Win **1st Place ($2,000 upfront)** and position **Loreweave** to capture the full **Builder Retention Prize (+$2,000 at Month 3 and +$4,000 at Month 6 = $8,000 total)** by shipping:
1. Idiomatic, rock-solid Gno code (`p/<user>/loreweave` + `r/<user>/loreweave`) — maximizing the **40% Technical Quality** weight.
2. Live, verifiable cross-realm composability (`r/<user>/loreweave_quests`).
3. A joyful, zero-friction `gnoweb` UX (`txlink` Adena buttons, clickable tag/type filters, Proof-of-Lore `/leaderboard`, 2 pre-seeded rich worlds) + an interactive visual force-graph companion (`viewer/index.html`).
4. Forward-looking AI / `gnomcp` support (`/json` and `/context/{entityID}`).

---

## 2. Realistic 10-Day Execution Schedule (Dec 7 → Dec 17)

| Day | Date | Milestone | Deliverables & Exit Criteria |
| :---: | :--- | :--- | :--- |
| **Day 1** | Dec 7 | **Environment & Pure Library Core** | Install/verify `gno`, `gnodev`, `gnokey`, testnet RPC & faucet; register namespace; create `p/<user>/loreweave` (`types.gno`, `graph.gno` CRUD + AVL indexes). `gno test` passes. |
| **Day 2** | Dec 8 | **Canon Voting, Lock & Pure Helpers** | Implement Quorum+Ratio voting (vote-flip/retract), Anti-Rug-Pull Canon Lock, `ContributorStats` Lore Score, `json.gno`, `render.gno` helpers (ASCII tree, `/context` builder), full `graph_test.gno`. |
| **Day 3** | Dec 9 | **Main Realm + First Testnet Deploy** | Build `r/<user>/loreweave` (`loreweave.gno`, `api.gno`, `render.gno` core routes + `txlink`). Run `gnodev` locally AND deploy v0.1 to official testnet early to verify `gnoweb` + Adena wallet flows! |
| **Day 4** | Dec 10 | **Full `Render()` Suite & AI Routes** | Complete all routes: `/world/{id}`, `/entity/{id}`, `/type/{type}`, `/tag/{tag}`, `/timeline`, `/canon`, `/leaderboard`, `/create`, `/json`, `/context/{id}`, `/export`, `/search?q=...` + pagination. |
| **Day 5** | Dec 11 | **Live Consumer Realm (`loreweave_quests`)** | Build and test `r/<user>/loreweave_quests` importing `r/<user>/loreweave`, enforcing `IsCanon()` on quest heroes & locations. Deploy to testnet and verify live cross-realm calls. |
| **Day 6** | Dec 12 | **Reproducible Deploy & World Seeding** | Write `scripts/seed/deploy.sh` & `seed_worlds.sh`. Seed **Aetheria** (12–15 entities, 20+ relations) and **The Gnome Tavern / Ecosystem Lore** (12–15 entities, 20+ relations) + trigger Canon promotions on testnet. |
| **Day 7** | Dec 13 | **Interactive Visual Force-Graph Viewer** | Build `viewer/index.html` querying `vm/qrender` (`/json`). Verify interactive nodes, Canon gold halos, world switcher, and click-through links to `gnoweb`. |
| **Day 8** | Dec 14 | **Security Audit, Edge Cases & UX Polish** | Stress-test pagination, JSON escaping, Canon immutability, vote-flip gaming prevention, malformed routes, and mobile `gnoweb` readability. Final testnet redeploy & re-seed. |
| **Day 9** | Dec 15–16 | **README, Docs & Demo Video** | Write a standout `README.md` (architecture diagram, live testnet links, 5-line import guide). Record and edit a crisp 2–4 min demo video covering the full end-to-end story. |
| **Day 10** | Dec 17 | **Dry-Run Verification & DoraHacks Submit** | Verify all live links, public GitHub repo, clean `gno test ./...`, video playback, and submit on DoraHacks **at least 12 hours before** the Dec 18 01:00 UTC deadline. |

---

## 3. Rules Compliance & Risk Management

### Hard Disqualification Rules (Zero Tolerance)
- **No `"Gno"` prefix:** Project name (`Loreweave`), GitHub repository name (`loreweave`), and realm/package paths (`p/<user>/loreweave`, `r/<user>/loreweave`, `r/<user>/loreweave_quests`) MUST NOT start with `gno` or imply official endorsement.
- **Live testnet deployment:** Must be live and working on the official Gno.land testnet at submission time with clickable deployment links.
- **Public repository + genuine Gno code + README + Demo video + Short description.**

### Risk Matrix
| Risk | Likelihood | Impact | Mitigation |
| :--- | :---: | :---: | :--- |
| **Testnet reset during judging** | Medium | High | Maintain 1-command `scripts/seed/deploy.sh` + `seed_worlds.sh` to redeploy and re-seed in under 2 minutes. |
| **Outdated Gno import paths (`std` vs `chain/runtime`, `p/nt/avl/v0`)** | Medium | High | Verify exact imports against live testnet & `gnodev` on Day 1 before writing business logic. |
| **Scope creep in 10 days** | High | High | Freeze MVP scope in `docs/prd.md`. Defer `supersedes` revisions and `ShortestPath` BFS until after Day 7 if ahead of schedule. |
| **Ugly `gnoweb` Markdown** | Medium | Medium | Test every route in `gnodev` and live `gnoweb` on desktop + mobile widths; use clean tables, badges, and `txlink` buttons. |
| **Cold-start / empty wiki impression** | High | High | Pre-seed 25–30 rich entities and 40+ relations across Aetheria + Gnome Tavern Lore. |

---

## 4. Post-Hackathon Builder Retention Roadmap (Months 1–6)

| Checkpoint | Required Metrics | Loreweave Action Plan |
| :--- | :--- | :--- |
| **Month 1–2** | Monthly mainnet release + 2 public updates/mo | Deploy to mainnet; host weekly **Gnome Tavern Canon Contests** in Discord/X; onboard 1–2 fellow hackathon builders to import `p/<user>/loreweave` or read `r/<user>/loreweave`. |
| **Month 3 Checkpoint** | Live on mainnet, 50 unique addresses, 500 direct txs, 20 MAU, 1+ project importing, 200 community members | Ship v1.1 (`ShortestPath` `/path/{a}/{b}` + `Supersedes` Canon revisions); submit Month 3 checkpoint form with metrics & demo. |
| **Month 4–5** | Monthly releases + 2 public updates/mo | Ship v1.2 (`gnomcp` AI Dungeon Master demo reading `/context/{id}` + Proof-of-Lore Season 2 rewards). |
| **Month 6 Checkpoint** | 100 unique addresses, 1,500 direct txs, 50 MAU, 500 community members | Ship v1.3 (DAO world governance / cross-world alliances); submit Month 6 checkpoint form. |
