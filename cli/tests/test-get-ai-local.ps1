# Local smoke test: grft get ai-bundle cursor with GRFT_BUNDLE_SOURCE (no network skills fetch).
$ErrorActionPreference = 'Stop'
$RepoRoot = (Resolve-Path (Join-Path $PSScriptRoot '..\..')).Path
$BundleRoot = if ($env:GRFT_BUNDLE_SOURCE) { $env:GRFT_BUNDLE_SOURCE } else { $RepoRoot }
$Tmp = Join-Path $env:TEMP "grft-get-ai-test-$(Get-Random)"
New-Item -ItemType Directory -Path $Tmp -Force | Out-Null
try {
    $env:GRFT_BUNDLE_SOURCE = $BundleRoot
    Push-Location $Tmp
    & (Join-Path $RepoRoot 'cli\get.ps1') get ai-bundle cursor | Out-Null
    node (Join-Path $RepoRoot 'scripts\validate-installed-layout.mjs') $Tmp
    if ($LASTEXITCODE -ne 0) { throw 'validate-installed-layout failed' }
    Write-Host 'test-get-ai-local: OK' -ForegroundColor Green
}
finally {
    Pop-Location
    Remove-Item -Recurse -Force $Tmp -ErrorAction SilentlyContinue
}