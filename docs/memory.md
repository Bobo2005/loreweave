# Loreweave — Project Memory & Technical Decisions Log

This file is the persistent memory of all locked architectural decisions, Gno.land invariants, hackathon rules, and verified environment details for **Loreweave**. Always consult this before making structural changes.

---

## 1. Locked Project Identity
- **Official Project Name:** `Loreweave` (changed from `Chronicle` on 2026-12-07)
- **GitHub Repo Name:** `loreweave` (NEVER use a `gno-` prefix)
- **Package & Realm Paths:**
  - `gno.land/p/<user>/loreweave` (Pure reusable library)
  - `gno.land/r/<user>/loreweave` (Main stateful realm)
  - `gno.land/r/<user>/loreweave_quests` (Live consumer demo realm)
- **Hackathon:** Gno.land Gnome Tavern Hackathon (DoraHacks)
- **Submission Deadline:** December 18, 2026 at 01:00 UTC

---

## 2. Non-Negotiable Gno.land Technical Invariants

1. **Pure packages (`p/`) CANNOT import realms (`r/`).**
   - Never design a `p/.../api` package that tries to read realm state.
   - `p/<user>/loreweave` holds reusable stateless logic & data structures (`Graph`, `Entity`, `Relation`, voting, rendering).
   - `r/<user>/loreweave` holds the singleton state and exposes public read functions (`GetEntity`, `GetRelations`, `IsCanon`) for other realms to import directly.
2. **Zero persistent native Go `map`s.**
   - All persistent collections inside `Graph` MUST use `*avl.Tree` with deterministic composite keys (`worldID:entityID`, `fromID:relID`, `toID:relID`, `targetID:voterAddr`, etc.).
   - Always maintain both `outRels` and `inRels` adjacency indexes so entity pages never scan all relations.
3. **Modern Interrealm Semantics (`cur realm` / `crossing()`).**
   - State-mutating realm functions take `cur realm` as their first parameter.
   - Use `runtime.PreviousRealm().Address()` for caller attribution.
   - Public read getters MUST return **value copies** (`Entity`, `[]Relation`, `World`), never mutable internal pointers.
4. **Anti-Rug-Pull Canon Immutability.**
   - Once `IsCanon == true`, `UpdateEntity` MUST revert/panic. Approved Canon cannot be silently edited into spam.
5. **Quorum + Approval Ratio Voting (With Vote-Flip).**
   - Canon requires `(Upvotes + Downvotes) >= world.CanonQuorum && (Upvotes * 100) / total >= world.CanonApprovalPct` (defaults: quorum `3`, approval `66%`).
   - Support `+1`, `-1`, and `0` (retract) cleanly without double-counting, and only award voter `LoreScore` once per `(targetID, voter)` pair to prevent score farming.
6. **Pure `gnoweb` UX First.**
   - `gnoweb` renders Markdown without client-side JS forms. Never rely on HTML `<form>` inputs.
   - Use clickable type filters (`/type/{type}`), clickable tag chips (`/tag/{tag}`), and 1-click Adena `txlink` buttons (`gno.land/p/moul/txlink`). Keep `/search?q=...` as a power-user URL route.
7. **Colocated Gno Tests.**
   - Put `*_test.gno` directly inside each package directory (`p/<user>/loreweave/graph_test.gno`, `r/<user>/loreweave/loreweave_test.gno`, `r/<user>/loreweave_quests/quests_test.gno`).

---

## 3. Top-1 Differentiators Locked Into Scope
1. **Live Consumer Realm (`r/<user>/loreweave_quests`)** — enforces `loreweave.IsCanon(...)` on testnet.
2. **2 Pre-Seeded Worlds** — `Aetheria` (fantasy) + `The Gnome Tavern` (Gno ecosystem/community lore), 25–30 entities & 40+ relations via reproducible `scripts/seed/`.
3. **Proof-of-Lore Leaderboard (`/leaderboard`)** — tracks `ContributorStats` & `LoreScore`.
4. **AI / `gnomcp` Context Route (`/context/{entityID}`)** + `/json` & `/export`.
5. **Interactive Visual Graph Viewer (`viewer/index.html`)** — queries `vm/qrender` on `/json`.

---

## 4. Environment & Verified Import Paths (Verified 2026-12-07)

| Setting | Value |
| :--- | :--- |
| Gno Namespace (`<user>`) | `nym-loreweave001` (registered on `onyx-1` by `g1gd2ucjtjwj9du7lfl04ja9fzt9cjqylqf92ch9`, tx `ba4502f11f75634832b8ecd794976690469a4ed0617e5bdec23597a500ae0efb`) |
| Active Testnet | **Onyx (Test17)** |
| Active Testnet Chain ID | `onyx-1` |
| Active Testnet RPC Endpoint | `https://rpc.onyx.testnets.gno.land:443` *(rolling: `https://rpc.latest.testnets.gno.land:443`)* |
| Active Testnet `gnoweb` URL | `https://onyx.testnets.gno.land` |
| AVL Package Path | `gno.land/p/nt/avl/v0` *(note: `Get(key)` returns single `any`, `nil` when missing)* |
| Formatting Package Path | `gno.land/p/nt/ufmt/v0` |
| TxLink Package Path | `gno.land/p/moul/txlink/v0` |
| Runtime Package Path | `cur.Previous().Address()` (realm capability token — replaces legacy `runtime.PreviousRealm()`) |
| Deployed `p/nym-loreweave001/loreweave` | LIVE on `onyx-1` (`https://onyx.testnets.gno.land/p/nym-loreweave001/loreweave`, height `1721334`, gas used `77,625,999`) |
| Deployed `r/nym-loreweave001/loreweave` | LIVE on `onyx-1` (`https://onyx.testnets.gno.land/r/nym-loreweave001/loreweave`, height `1721345`, 2 worlds, 27 entities, 42 relations, 12 Canon — all 15 routes verified) |
| Deployed `r/nym-loreweave001/loreweave_quests` | LIVE on `onyx-1` (`https://onyx.testnets.gno.land/r/nym-loreweave001/loreweave_quests`, Canon-gated quests verified) |
| Live JSON Endpoint | `https://onyx.testnets.gno.land/r/nym-loreweave001/loreweave:json` |
| Live AI `/context` Sample | `https://onyx.testnets.gno.land/r/nym-loreweave001/loreweave:context/ent_000001` |
| Live Leaderboard | `https://onyx.testnets.gno.land/r/nym-loreweave001/loreweave:leaderboard` |
| Hosted `viewer/index.html` URL | `Pending GitHub Pages push (Phase 18)` |

---

## 5. Official Hackathon Resources
- **Gno.land Docs:** https://docs.gno.land
- **Getting Started:** https://docs.gno.land/builders/getting-started
- **Networks (Chain IDs & RPCs):** https://docs.gno.land/resources/gnoland-networks
- **Testnet Faucet:** https://faucet.gno.land
- **Local Dev (`gnodev`):** https://docs.gno.land/resources/gnodev
- **Build with AI (`gnomcp`):** https://mcp.gno.dev
- **Adena Wallet:** https://adena.app
- **GnoScan Explorer:** https://gnoscan.io
- **GnoSwap DEX:** https://gnoswap.io
- **Gnosh AI:** https://gnosh.ai
- **Gno.land GitHub:** https://github.com/gnolang/gno
- **Awesome Gno:** https://github.com/gnoverse/awesome-gno
- **Discord (`#gnome-tavern-hackathon`):** https://discord.gg/gnoland
- **X:** https://twitter.com/_gnoland
