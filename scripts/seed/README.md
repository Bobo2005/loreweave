# Loreweave Deploy & World-Seeding Scripts

One-command, reproducible scripts to deploy all Loreweave packages/realms and populate both starter worlds (**Aetheria** + **The Gnome Tavern**) plus **Loreweave Quests** in under 2 minutes — ideal for initial launch or instant recovery after any Gno.land testnet reset.

## Windows (PowerShell)

### 1. Deploy All 3 Packages/Realms (Dependency Order)
```powershell
.\scripts\seed\deploy.ps1
```
*(If `p/nym-loreweave001/loreweave` and `r/nym-loreweave001/loreweave` are already live and you only want to deploy `loreweave_quests`, pass `-SkipCore`:)*
```powershell
.\scripts\seed\deploy.ps1 -SkipCore
```

### 2. Seed Both Worlds + Canon Votes + Live Quests
```powershell
.\scripts\seed\seed_worlds.ps1
```
Seeds:
- **2 Worlds:** `aetheria` (Aetheria) & `gnome-tavern` (The Gnome Tavern — Ecosystem Lore)
- **26 Entities** (13 per world across Characters, Places, Events, Items, Factions, Concepts)
- **42 Typed Relations** (21 per world)
- **12 Locked Canon Entities** + **4 Canon Relations** (leaving 14 Draft entities open for judges/visitors to vote into Canon!)
- **3 Live Canon-Gated Quests** on `r/nym-loreweave001/loreweave_quests` (2 active, 1 completed)

## Linux / macOS (Bash)
```bash
bash ./scripts/seed/deploy.sh
```
