# Gno.land Gnome Tavern Hackathon — Builder Skill & Reference Guide

Use this skill file as the authoritative rulebook and Gno.land engineering reference whenever writing, testing, deploying, or reviewing code for **Loreweave**.

---

## 1. Hackathon Rules & Judging Rubric (Gnome Tavern)

- **Organizer:** GnoLand (BVI) Limited (hosted on DoraHacks)
- **Submission Window:** November 23, 2026 01:00 UTC → **December 18, 2026 01:00 UTC**
- **Judging:** December 18 – 21, 2026 | **Winners:** December 21 | **KYC Deadline:** December 22 | **Payout:** December 23 – 24
- **Prizes:**
  - **1st Place:** $2,000 upfront + up to $2,000 (Month 3) + up to $4,000 (Month 6) = **$8,000 total**
  - **2nd Place:** $1,000 upfront + up to $3,000 retention = **$4,000 total**
  - **Builder Awards (14 projects):** $500 upfront + up to $1,500 retention = **$2,000 total each**
- **Judging Weights:**
  - **Technical Quality — 40%:** Correct, clear, idiomatic Gno code working as described in deployment
  - **User Appeal — 20%:** Polished, shareable experience people want to use
  - **Creativity — 20%:** Original idea or fresh take on what can be built on Gno.land
  - **Docs & Demo — 20%:** Crystal-clear README + demo video showing the product working
- **Mandatory Submission Artifacts:**
  1. Live deployment link on Gno.land testnet
  2. Public code repository
  3. Genuine Gno component (realm + pure package)
  4. README explaining what it does, how to use it, and how to import it
  5. Demo video showing it working end-to-end
  6. Short description
- **Disqualification Traps:**
  - **NEVER** use the `"Gno"` prefix in the project name, repository name, or branding (implies official endorsement).
  - Never submit undeployed code, mockups-only, plagiarized, or mass-generated work.
  - Never use team-funded wallets to fake Retention Prize usage metrics.

---

## 2. Essential Gno.land Engineering Rules (Zero-Mistake Checklist)

### A. Pure Packages (`p/`) vs. Realms (`r/`)
- **Pure packages (`gno.land/p/...`)** are **stateless**. They CANNOT import any realm (`gno.land/r/...`) and should not hold mutable global state.
- **Realms (`gno.land/r/...`)** are stateful smart contracts. They CAN import pure packages (`p/`) and other realms (`r/`), and expose `Render(path string) string` for `gnoweb`.
- **Rule for Loreweave:**
  - Put reusable types, `Graph` struct, AVL logic, voting math, JSON/Markdown builders in `gno.land/p/<user>/loreweave`.
  - Put singleton world state, `cur realm` write functions, `Render()`, and value-copy public getters in `gno.land/r/<user>/loreweave`.

### B. `gnomod.toml` Configuration
Every package and realm directory has its own `gnomod.toml`:
```toml
module = "gno.land/p/<user>/loreweave"
gno = "0.9"
```
```toml
module = "gno.land/r/<user>/loreweave"
gno = "0.9"
```

### C. Interrealm Crossing (`cur realm` / `crossing()`)
- State-mutating exported realm functions take `cur realm` as their first parameter:
  ```go
  func CreateEntity(cur realm, worldID, entityType, name, desc, tagsCSV string) string {
      caller := runtime.PreviousRealm().Address()
      // ...
  }
  ```
- When calling a crossing function from another realm or a test, pass `cross`:
  ```go
  loreweave.CreateEntity(cross, "aetheria", "character", "Aria", "A ranger...", "ranger,hero")
  ```
- Read-only exported realm functions (`GetEntity`, `GetRelations`, `IsCanon`) do NOT mutate state and MUST return **value copies** (never raw pointers into internal AVL trees).

### D. Deterministic Storage with `avl.Tree`
- Avoid native Go `map`s in persistent realm state (iteration order is non-deterministic).
- Use `gno.land/p/nt/avl/v0` (verify exact path on active testnet):
  - `tree := avl.NewTree()`
  - `tree.Set(key, val)`, `val, ok := tree.Get(key)`, `tree.Remove(key)`
  - Prefix range scan: `tree.Iterate(prefix, prefix+"\xff", func(k string, v any) bool { ...; return false })`
  - Latest-first scan: `tree.ReverseIterate("", "", func(k string, v any) bool { ...; return false })`
- Zero-pad sequential IDs (`ent_000001`, `rel_000001`) so AVL lexicographical order equals chronological order.

### E. `gnoweb` & `txlink` Best Practices
- `gnoweb` renders Markdown returned by `Render(path string) string`. It does **not** run arbitrary client-side JS `<form>` elements.
- Use `gno.land/p/moul/txlink` to generate clickable Adena wallet transaction links directly inside Markdown:
  ```go
  txlink.Call("VoteEntity", "entityID", entity.ID, "vote", "1")
  ```
- Always escape user-supplied strings in Markdown tables/links (e.g., pipes `|`, newlines, brackets) and in `/json` output (`"`, `\`, `\n`, `\r`, `\t`).

### F. Local Development, Testing & Deployment Commands
```bash
# Run all unit and cross-realm tests
gno test -v ./p/... ./r/...

# Start local Gno.land node + gnoweb UI
gnodev -paths ./p/<user>/loreweave,./r/<user>/loreweave,./r/<user>/loreweave_quests

# Add/check local key with gnokey
gnokey add mybuilder
gnokey list

# Deploy package or realm to testnet (example — verify exact chain-id & remote from docs.gno.land)
gnokey maketx addpkg \
  -pkgpath "gno.land/p/<user>/loreweave" \
  -pkgdir "./p/<user>/loreweave" \
  -gas-fee 1000000ugnot \
  -gas-wanted 5000000 \
  -broadcast \
  -chainid "<CHAIN_ID>" \
  -remote "<RPC_URL>" \
  mybuilder

# Call a realm function on testnet
gnokey maketx call \
  -pkgpath "gno.land/r/<user>/loreweave" \
  -func "CreateWorld" \
  -args "aetheria" \
  -args "Aetheria" \
  -args "A shattered realm of floating isles and ancient weavers." \
  -args "3" \
  -args "66" \
  -gas-fee 1000000ugnot \
  -gas-wanted 2000000 \
  -broadcast \
  -chainid "<CHAIN_ID>" \
  -remote "<RPC_URL>" \
  mybuilder
```

### G. Querying `Render()` via RPC (`vm/qrender`) for `viewer/index.html`
- RPC endpoint: `POST <RPC_URL>` (JSON-RPC `abci_query`) or `GET <RPC_URL>/abci_query?path="vm/qrender"&data="gno.land/r/<user>/loreweave:json"`
- Response `result.response.value` is Base64-encoded UTF-8 string containing the exact output of `Render("json")`.

---

## 3. Official Ecosystem Resources
- **Gno.land Docs:** https://docs.gno.land
- **Getting Started:** https://docs.gno.land/builders/getting-started
- **Testnet Networks (Chain IDs & RPCs):** https://docs.gno.land/resources/gnoland-networks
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
