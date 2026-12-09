param(
    [string]$Namespace = "nym-loreweave001",
    [string]$KeyName   = "loreweave_deployer",
    [string]$ChainID   = "onyx-1",
    [string]$Remote    = "https://rpc.onyx.testnets.gno.land:443",
    [string]$GasFee    = "10000000ugnot",
    [string]$GasWanted = "100000000",
    [string]$MaxDeposit = "100000000ugnot",
    [switch]$SkipCore  # Set -SkipCore to only deploy loreweave_quests
)

$ErrorActionPreference = "Stop"

# Prompt once for key passphrase so all addpkg txs run unattended.
$secPass = Read-Host "Enter gnokey passphrase for '$KeyName'" -AsSecureString
$bstr = [System.Runtime.InteropServices.Marshal]::SecureStringToBSTR($secPass)
$plainPass = [System.Runtime.InteropServices.Marshal]::PtrToStringAuto($bstr)
[System.Runtime.InteropServices.Marshal]::ZeroFreeBSTR($bstr)

function Invoke-GnokeyWithPass {
    param([string[]]$ArgList, [string]$Pass)
    $psi = New-Object System.Diagnostics.ProcessStartInfo
    $psi.FileName = (Get-Command gnokey).Source
    $quoted = $ArgList | ForEach-Object {
        if ($_ -match '[\s"]') { '"' + ($_ -replace '"', '\"') + '"' } else { $_ }
    }
    $psi.Arguments = ($quoted -join ' ')
    $psi.UseShellExecute = $false
    $psi.RedirectStandardInput = $true
    $psi.RedirectStandardOutput = $true
    $psi.RedirectStandardError = $true
    $proc = [System.Diagnostics.Process]::Start($psi)
    $proc.StandardInput.Write($Pass + "`n")
    $proc.StandardInput.Close()
    $stdout = $proc.StandardOutput.ReadToEnd()
    $stderr = $proc.StandardError.ReadToEnd()
    $proc.WaitForExit()
    if ($stdout) { Write-Host $stdout }
    if ($stderr) { Write-Host $stderr -ForegroundColor Yellow }
    return $proc.ExitCode
}

function Deploy-Pkg {
    param([string]$PkgPath, [string]$PkgDir)
    Write-Host "`n==> Deploying $PkgPath from $PkgDir ..." -ForegroundColor Cyan
    $argsList = @(
        "maketx", "addpkg",
        "-pkgpath", $PkgPath,
        "-pkgdir", $PkgDir,
        "-gas-fee", $GasFee,
        "-gas-wanted", $GasWanted,
        "-max-deposit", $MaxDeposit,
        "-broadcast",
        "-insecure-password-stdin",
        "-chainid", $ChainID,
        "-remote", $Remote,
        $KeyName
    )
    $code = Invoke-GnokeyWithPass -ArgList $argsList -Pass $plainPass
    if ($code -ne 0) {
        throw "Failed to deploy $PkgPath"
    }
    Write-Host "OK: $PkgPath deployed!" -ForegroundColor Green
}

if (-not $SkipCore) {
    Deploy-Pkg -PkgPath "gno.land/p/$Namespace/loreweave" -PkgDir "./p/$Namespace/loreweave"
    Deploy-Pkg -PkgPath "gno.land/r/$Namespace/loreweave" -PkgDir "./r/$Namespace/loreweave"
}
Deploy-Pkg -PkgPath "gno.land/r/$Namespace/loreweave_quests" -PkgDir "./r/$Namespace/loreweave_quests"

Write-Host "`nAll packages deployed to $ChainID!" -ForegroundColor Green
Write-Host "Main Realm:   https://onyx.testnets.gno.land/r/$Namespace/loreweave"
Write-Host "Quests Realm: https://onyx.testnets.gno.land/r/$Namespace/loreweave_quests"
