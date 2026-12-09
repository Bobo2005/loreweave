# Loreweave — Session Handoff & Context Transfer

**Last Updated:** December 7, 2026  
**Project Status:** Planning & Documentation Complete — Ready for Phase 1 Implementation  
**Submission Deadline:** December 18, 2026 at 01:00 UTC

---

## 1. Current State Summary

All strategic analysis, technical architecture corrections, and documentation have been finalized:
- Project name locked to **Loreweave** (strictly compliant with the no-`"Gno"`-prefix rule).
- Root plan updated in `plan.md`.
- Complete documentation suite created in `docs/`:
  - `docs/prd.md` — Full Product Requirements Document
  - `docs/architecture.md` — Deep Gno.land technical specification (AVL schemas, `cur realm`/`crossing()`, routes, consumer realm, visual viewer)
  - `docs/project-plan.md` — 10-day execution schedule & Builder Retention Prize roadmap
  - `docs/TODO.md` — Granular engineering checklist
  - `docs/memory.md` — Non-negotiable technical invariants & environment config table
  - `docs/hackathon-skill.md` — Gno.land & Gnome Tavern Hackathon reference guide
  - `docs/20-phase-prompts.md` — 20 sequential copy-paste prompts to build, test, deploy, seed, and submit Loreweave

**Code Written So Far:** None yet (clean workspace ready for Phase 1 scaffolding).

---

## 2. Key Architectural Decisions Already Made (Do Not Re-Debate)

1. **Package Split:** `gno.land/p/<user>/loreweave` (pure reusable library) + `gno.land/r/<user>/loreweave` (live stateful realm) + `gno.land/r/<user>/loreweave_quests` (live consumer realm proving Canon composability).
2. **Storage:** 100% `avl.Tree` with composite keys + `outRels`/`inRels` adjacency indexes. Zero persistent Go `map`s.
3. **Canon Governance:** Quorum (`3`) + Approval Ratio (`66%`), vote-flip/retract (`+1`/`-1`/`0`), and **automatic immutability** once `IsCanon == true`.
4. **Top-1 Differentiators Included in MVP:**
   - Multi-world support pre-seeded with **Aetheria** + **The Gnome Tavern (Ecosystem Lore)**
   - Proof-of-Lore `/leaderboard`
   - AI / `gnomcp` `/context/{entityID}` + `/json` + `/export`
   - Live Canon-gated consumer realm (`r/<user>/loreweave_quests`)
   - Interactive static force-graph viewer (`viewer/index.html`) querying `vm/qrender`

---

## 3. Immediate Next Actions (Start Here)

1. **Pick/Register Gno Namespace (`<user>`):** Confirm the exact Gno username/namespace to use in `gnomod.toml` (no `"gno"` prefix).
2. **Verify Local Toolchain & Testnet:**
   - Check `gno version`, `gnodev`, `gnokey`.
   - Look up active testnet Chain ID and RPC endpoint at https://docs.gno.land/resources/gnoland-networks.
   - Verify exact import paths (`gno.land/p/nt/avl/v0`, `gno.land/p/nt/ufmt/v0`, `gno.land/p/moul/txlink`, `chain/runtime`) and record them in `docs/memory.md`.
3. **Execute `docs/20-phase-prompts.md` starting at Phase 1.**

---

## 4. How Another Agent or Collaborator Should Pick Up This Project

1. Read `docs/memory.md` and `docs/hackathon-skill.md` first (5 minutes) so you never violate Gno invariants or hackathon rules.
2. Check `docs/TODO.md` to see which phases are checked off.
3. Follow `docs/20-phase-prompts.md` sequentially — never skip `gno test` verification between phases.
4. Before ending any work session, update:
   - `docs/TODO.md` (check off completed items)
   - `docs/memory.md` (record deployed testnet addresses/URLs and any discovered quirks)
   - `docs/handoff.md` (update "Current State Summary" and "Immediate Next Actions")
