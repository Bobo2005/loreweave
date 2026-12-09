param(
    [string]$Namespace = "nym-loreweave001",
    [string]$KeyName   = "loreweave_deployer",
    [string]$ChainID   = "onyx-1",
    [string]$Remote    = "https://rpc.onyx.testnets.gno.land:443",
    [string]$GasFee    = "2000000ugnot",
    [string]$GasWanted = "40000000",
    [string]$MaxDeposit = "10000000ugnot",
    [switch]$SkipWorlds,
    [int]$StartEntityIndex = 1,
    [switch]$OnlyFinishTail
)

$ErrorActionPreference = "Stop"

$LoreweavePkg = "gno.land/r/$Namespace/loreweave"
$QuestsPkg    = "gno.land/r/$Namespace/loreweave_quests"

# Prompt once for key passphrase so all seed transactions run unattended.
$secPass = Read-Host "Enter gnokey passphrase for '$KeyName'" -AsSecureString
$bstr = [System.Runtime.InteropServices.Marshal]::SecureStringToBSTR($secPass)
$plainPass = [System.Runtime.InteropServices.Marshal]::PtrToStringAuto($bstr)
[System.Runtime.InteropServices.Marshal]::ZeroFreeBSTR($bstr)

function Invoke-GnoCall {
    param(
        [string]$PkgPath,
        [string]$Func,
        [string[]]$CallArgs
    )
    $cmdArgs = @(
        "maketx", "call",
        "-pkgpath", $PkgPath,
        "-func", $Func,
        "-gas-fee", $GasFee,
        "-gas-wanted", $GasWanted,
        "-max-deposit", $MaxDeposit,
        "-broadcast",
        "-insecure-password-stdin",
        "-chainid", $ChainID,
        "-remote", $Remote
    )
    foreach ($a in $CallArgs) {
        $cmdArgs += "-args"
        $cmdArgs += $a
    }
    $cmdArgs += $KeyName

    Write-Host "-> $Func ($($CallArgs[0]), $($CallArgs[1]))" -ForegroundColor DarkCyan
    $psi = New-Object System.Diagnostics.ProcessStartInfo
    $psi.FileName = (Get-Command gnokey).Source
    $quoted = $cmdArgs | ForEach-Object {
        if ($_ -match '[\s"]') { '"' + ($_ -replace '"', '\"') + '"' } else { $_ }
    }
    $psi.Arguments = ($quoted -join ' ')
    $psi.UseShellExecute = $false
    $psi.RedirectStandardInput = $true
    $psi.RedirectStandardOutput = $true
    $psi.RedirectStandardError = $true
    $proc = [System.Diagnostics.Process]::Start($psi)
    $proc.StandardInput.Write($plainPass + "`n")
    $proc.StandardInput.Close()
    $stdout = $proc.StandardOutput.ReadToEnd()
    $stderr = $proc.StandardError.ReadToEnd()
    $proc.WaitForExit()
    if ($proc.ExitCode -ne 0) {
        if ($stdout) { Write-Host $stdout }
        if ($stderr) { Write-Host $stderr -ForegroundColor Red }
        throw "Call failed: $PkgPath.$Func ($($CallArgs -join ', '))"
    }
}

if (-not $OnlyFinishTail) {
if (-not $SkipWorlds) {
    Write-Host "=== 1. Creating Worlds (Aetheria + The Gnome Tavern) ===" -ForegroundColor Cyan
    # Quorum=1 @ 66% on testnet lets key starter lore lock into Canon immediately while leaving drafts for judges/visitors to vote on!
    Invoke-GnoCall $LoreweavePkg "CreateWorld" @("aetheria", "Aetheria", "A shattered archipelago of floating sky-isles held aloft by ancient resonance crystals and collaborative weavers.", "1", "66")
    Invoke-GnoCall $LoreweavePkg "CreateWorld" @("gnome-tavern", "The Gnome Tavern", "Living community lore of the Gno.land ecosystem: realms, tools, builders, and hackathon legends.", "1", "66")
} else {
    Write-Host "=== 1. Skipping World Creation (-SkipWorlds) ===" -ForegroundColor DarkYellow
}

Write-Host "`n=== 2. Seeding 26 Entities (Starting at #$StartEntityIndex) ===" -ForegroundColor Cyan
$allEntities = @(
    @("aetheria", "character", "Aria the Wanderer", "A sky-ranger who maps drifting trade currents between the fractured isles and guards the Whispering Woods.", "ranger,hero,navigator"),
    @("aetheria", "character", "Archivist Veyra", "Keeper of the Crystal Loom who transcribes oral histories into permanent resonance shards.", "scholar,weaver,canon-keeper"),
    @("aetheria", "character", "Captain Thorne", "Airship corsair turned reluctant protector of the Skybridge convoys.", "captain,airship,rogue"),
    @("aetheria", "character", "Kaelen the Hollow", "A former resonance smith seeking to unbind the Anchor Stones to reshape Aetheria.", "antagonist,smith,exile"),
    @("aetheria", "place", "Whispering Woods", "An ancient silver-pine forest floating at the eastern rim where leaves hum with recorded memories.", "forest,sanctuary,east-rim"),
    @("aetheria", "place", "Citadel of Glass", "A suspended crystalline library housing the Great Loom and the Council of Weavers.", "citadel,library,capital"),
    @("aetheria", "place", "The Sundered Spire", "A cracked basalt obelisk drifting above the Cloud Sea where the Shattering began.", "ruins,spire,danger"),
    @("aetheria", "event", "The Shattering", "The cataclysmic fracture that broke the Old Continent into drifting sky-isles three centuries ago.", "history,cataclysm,origin"),
    @("aetheria", "event", "Concord of the Loom", "The historic treaty establishing community-verified Canon so no single ruler could rewrite history.", "history,treaty,governance"),
    @("aetheria", "item", "Starthread Compass", "A brass astrolabe that points toward the strongest Canon resonance crystal in the sky.", "relic,navigation,brass"),
    @("aetheria", "item", "Resonance Shard", "A humming quartz prism that locks verified memories so they can never be altered.", "relic,crystal,immutable"),
    @("aetheria", "faction", "Order of the Loom", "Guild of archivists and rangers sworn to protect Canon records across all floating isles.", "guild,archivists,order"),
    @("aetheria", "concept", "Canon Resonance", "The physical law of Aetheria by which consensus truth hardens into unbreakable crystal.", "magic,lore-law,consensus"),
    @("gnome-tavern", "character", "The Barkeep", "Tireless steward of the Gnome Tavern who pours mugs of deterministic Go and welcomes every builder.", "steward,host,tavern"),
    @("gnome-tavern", "character", "Jae the Architect", "Co-founder of Tendermint and creator of Gno.land, envisioning transparent proof-of-contribution software.", "founder,architect,visionary"),
    @("gnome-tavern", "character", "The Realm Weaver", "An anonymous pseudonymous hacker shipping composable AVL graphs and interrealm quests before deadline.", "builder,hacker,pseudonymous"),
    @("gnome-tavern", "place", "The Gnome Tavern Hall", "A warm timber hall perched on the Onyx frontier where builders pull up a stool and ship real code.", "tavern,hub,frontier"),
    @("gnome-tavern", "place", "Onyx Testnet Frontier", "The live proving ground (onyx-1) where new realms, pure packages, and txlinks face the real world.", "testnet,onyx,frontier"),
    @("gnome-tavern", "place", "The Render Gallery", "A sunlit hall of pure Markdown pages rendered directly from on-chain state via gnoweb.", "gnoweb,markdown,gallery"),
    @("gnome-tavern", "event", "Gnome Tavern Hackathon", "The grand December 2026 builder gathering awarding 40,000 USD in GNOT to teams who ship working realms.", "hackathon,december-2026,milestone"),
    @("gnome-tavern", "event", "The Crossing Awakening", "The upgrade introducing capability-based cur realm crossing for safe interrealm composition.", "upgrade,interrealm,security"),
    @("gnome-tavern", "item", "Adena Signet", "A gleaming browser wallet signet that turns a single gnoweb txlink click into a signed transaction.", "wallet,adena,txlink"),
    @("gnome-tavern", "item", "GnoVM Interpreter", "The deterministic Go virtual machine executing realms and pure packages with transparent state.", "vm,engine,deterministic"),
    @("gnome-tavern", "item", "gnomcp Conduit", "An AI bridge enabling autonomous agents to query structured on-chain lore and realm context.", "ai,mcp,agents"),
    @("gnome-tavern", "faction", "The Builders Guild", "A global fellowship of open-source developers contributing packages, realms, and tooling to Gno.land.", "guild,builders,open-source"),
    @("gnome-tavern", "concept", "Proof of Contribution", "The guiding ethos rewarding verifiable code, community adoption, and long-term builder retention.", "ethos,governance,retention")
)
for ($i = $StartEntityIndex; $i -le $allEntities.Count; $i++) {
    Write-Host "  [Entity $i/$($allEntities.Count)]" -NoNewline
    Invoke-GnoCall $LoreweavePkg "CreateEntity" $allEntities[$i - 1]
}

Write-Host "`n=== 4. Creating 42 Interconnected Relations ===" -ForegroundColor Cyan
# Aetheria (21 relations)
$aetheriaRels = @(
    @("ent_000001", "ent_000005", "lives_in",        "Aria patrols and dwells among the silver pines."),
    @("ent_000001", "ent_000010", "wields",          "Aria navigates the Cloud Sea with the Starthread Compass."),
    @("ent_000001", "ent_000012", "member_of",       "Aria serves as Chief Scout of the Order of the Loom."),
    @("ent_000001", "ent_000002", "allied_with",     "Aria brings newly discovered shards to Archivist Veyra."),
    @("ent_000001", "ent_000003", "allied_with",     "Aria charters Captain Thorne's airship for rim expeditions."),
    @("ent_000001", "ent_000004", "opposes",         "Aria tracks Kaelen's raids on outer resonance shrines."),
    @("ent_000002", "ent_000006", "located_in",      "Veyra curates the archives inside the Citadel of Glass."),
    @("ent_000002", "ent_000012", "leads",           "Veyra chairs the Council of the Order of the Loom."),
    @("ent_000002", "ent_000011", "curates",         "Veyra seals verified Canon inside Resonance Shards."),
    @("ent_000002", "ent_000009", "authored",        "Veyra drafted the original Concord of the Loom."),
    @("ent_000003", "ent_000006", "visits",          "Thorne docks at the Citadel sky-piers to resupply."),
    @("ent_000003", "ent_000007", "survived",        "Thorne once escaped a storm above the Sundered Spire."),
    @("ent_000004", "ent_000007", "occupies",        "Kaelen conducts forbidden experiments at the Sundered Spire."),
    @("ent_000004", "ent_000008", "obsessed_with",   "Kaelen seeks to reverse or weaponize the Shattering."),
    @("ent_000004", "ent_000012", "exiled_from",     "Kaelen was cast out of the Order for tampering with Canon."),
    @("ent_000005", "ent_000013", "empowered_by",    "Whispering Woods echoes with natural Canon Resonance."),
    @("ent_000006", "ent_000009", "hosted",          "The Concord of the Loom was ratified in the Citadel."),
    @("ent_000007", "ent_000008", "origin_of",       "The Shattering fractured outward from the Sundered Spire."),
    @("ent_000009", "ent_000013", "codified",        "The Concord formalized Canon Resonance into public law."),
    @("ent_000010", "ent_000011", "resonates_with",  "The Compass needle locks onto genuine Resonance Shards."),
    @("ent_000012", "ent_000005", "protects",        "The Order maintains watchtowers around the Whispering Woods.")
)

# Gnome Tavern (21 relations)
$tavernRels = @(
    @("ent_000014", "ent_000017", "stewards",        "The Barkeep keeps the hearth lit inside the Gnome Tavern Hall."),
    @("ent_000014", "ent_000020", "hosts",           "The Barkeep welcomes every team entering the Gnome Tavern Hackathon."),
    @("ent_000014", "ent_000025", "allied_with",     "The Barkeep collaborates closely with the Builders Guild."),
    @("ent_000015", "ent_000023", "created",         "Jae architected the deterministic GnoVM Interpreter."),
    @("ent_000015", "ent_000026", "championed",      "Jae formulated Proof of Contribution as a core pillar."),
    @("ent_000015", "ent_000025", "inspired",        "Jae's work rallied the global Builders Guild."),
    @("ent_000016", "ent_000017", "frequents",       "The Realm Weaver codes late into the night at the Tavern Hall."),
    @("ent_000016", "ent_000018", "deploys_to",      "The Realm Weaver ships live realms on the Onyx Testnet Frontier."),
    @("ent_000016", "ent_000020", "competes_in",     "The Realm Weaver entered Loreweave into the Gnome Tavern Hackathon."),
    @("ent_000016", "ent_000022", "uses",            "The Realm Weaver signs 1-click txlink votes with the Adena Signet."),
    @("ent_000016", "ent_000024", "integrates",      "The Realm Weaver exposes /context briefs for the gnomcp Conduit."),
    @("ent_000017", "ent_000018", "located_in",      "The Gnome Tavern Hall stands on the Onyx Testnet Frontier."),
    @("ent_000017", "ent_000019", "connects_to",     "Every table in the Tavern opens directly into the Render Gallery."),
    @("ent_000018", "ent_000023", "powered_by",      "Onyx Testnet executes every realm inside the GnoVM Interpreter."),
    @("ent_000019", "ent_000022", "interacts_via",   "Render Gallery pages trigger Adena Signet transactions via txlink."),
    @("ent_000020", "ent_000026", "rewards",         "The Hackathon Retention Pool directly rewards Proof of Contribution."),
    @("ent_000021", "ent_000023", "upgraded",        "The Crossing Awakening added cur realm capabilities to GnoVM."),
    @("ent_000021", "ent_000018", "activated_on",    "Onyx Testnet runs capability-based interrealm crossing."),
    @("ent_000024", "ent_000019", "reads_from",      "gnomcp Conduit pulls deterministic context from Render Gallery routes."),
    @("ent_000025", "ent_000020", "participates_in", "Members of the Builders Guild gather for the Gnome Tavern Hackathon."),
    @("ent_000025", "ent_000026", "upholds",         "The Builders Guild lives by open-source Proof of Contribution.")
)

foreach ($r in ($aetheriaRels + $tavernRels)) {
    Invoke-GnoCall $LoreweavePkg "CreateRelation" $r
}

Write-Host "`n=== 5. Promoting Key Entities & Relations to Locked Canon ===" -ForegroundColor Cyan
# Promote key heroes, places, events, and concepts across both worlds (leaving others as Draft for live voting!)
$canonEntities = @(
    "ent_000001", # Aria the Wanderer (character)
    "ent_000002", # Archivist Veyra (character)
    "ent_000005", # Whispering Woods (place)
    "ent_000006", # Citadel of Glass (place)
    "ent_000008", # The Shattering (event)
    "ent_000013", # Canon Resonance (concept)
    "ent_000014", # The Barkeep (character)
    "ent_000016", # The Realm Weaver (character)
    "ent_000017", # The Gnome Tavern Hall (place)
    "ent_000018", # Onyx Testnet Frontier (place)
    "ent_000020"  # Gnome Tavern Hackathon (event)
)
foreach ($eid in $canonEntities) {
    Invoke-GnoCall $LoreweavePkg "VoteEntity" @($eid, "1")
}
}

Write-Host "`n=== 6. Finishing Final Canon Votes & Live Canon-Gated Quests ===" -ForegroundColor Cyan
Invoke-GnoCall $LoreweavePkg "VoteEntity" @("ent_000026", "1")
foreach ($rid in @("rel_000001", "rel_000007", "rel_000022", "rel_000029")) {
    Invoke-GnoCall $LoreweavePkg "VoteRelation" @($rid, "1")
}
Invoke-GnoCall $QuestsPkg "CreateQuest" @("Patrol the Whispering Woods", "Track resonance anomalies along the eastern rim before Kaelen's raiders arrive.", "ent_000001", "ent_000005")
Invoke-GnoCall $QuestsPkg "CreateQuest" @("Seal the Citadel Archives", "Transcribe three newly recovered shards into permanent Canon inside the Citadel of Glass.", "ent_000002", "ent_000006")
Invoke-GnoCall $QuestsPkg "CreateQuest" @("Ship Before the Tavern Bell", "Deploy a composable interrealm demo on the Onyx Testnet Frontier before December 18.", "ent_000016", "ent_000018")
Invoke-GnoCall $QuestsPkg "CompleteQuest" @("qst_000003", "Loreweave and Loreweave Quests shipped live on onyx-1 with 11/11 passing tests!")

Write-Host "`n=== SEEDING COMPLETE! ===" -ForegroundColor Green
Write-Host "2 Worlds | 26 Entities | 42 Relations | 12 Locked Canon Entities | 3 Live Canon-Gated Quests"
Write-Host "Explore Main Realm:   https://onyx.testnets.gno.land/r/$Namespace/loreweave"
Write-Host "Explore Quests Realm: https://onyx.testnets.gno.land/r/$Namespace/loreweave_quests"
