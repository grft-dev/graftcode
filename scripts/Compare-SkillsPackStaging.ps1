#Requires -Version 5.1
<#
  Compare unpacked staging trees from Node and PowerShell pack builds (content, not ZIP hash).
  Usage: run npm run build:pack and npm run build:pack:openbot, then:
         .\scripts\Build-SkillsPack.ps1 -Target Canonical
         .\scripts\Build-SkillsPack.ps1 -Target OpenBot
         .\scripts\Compare-SkillsPackStaging.ps1
#>
param([string]$SourceRoot = (Join-Path $PSScriptRoot '..'))

$ErrorActionPreference = 'Stop'
$DistDir = Join-Path (Resolve-Path $SourceRoot).Path 'dist'
$dirs = Get-ChildItem $DistDir -Directory | Where-Object { $_.Name -match '^_staging-' }
if (-not $dirs) { throw "No staging folders in dist/" }

function Get-RelFiles($Root) {
    $map = @{}
    Get-ChildItem $Root -Recurse -File | ForEach-Object {
        $rel = $_.FullName.Substring($Root.Length + 1) -replace '\\', '/'
        $norm = ((Get-Content $_.FullName -Raw -Encoding UTF8) -replace "`r`n", "`n").TrimEnd("`n")
        $map[$rel] = $norm
    }
    return $map
}

foreach ($tag in @('canonical', 'openbot')) {
    $node = $dirs | Where-Object { $_.Name -match "-$tag$" -and $_.Name -notmatch '-ps-' } | Sort-Object Name | Select-Object -Last 1
    $ps = $dirs | Where-Object { $_.Name -match "-ps-.*-$tag$" } | Sort-Object Name | Select-Object -Last 1
    if (-not $node -or -not $ps) {
        Write-Warning "Skip $tag — node=$($node.Name) ps=$($ps.Name)"
        continue
    }
  $nodeGen = (Get-Content (Join-Path $node.FullName 'STAGING.generator') -Raw -ErrorAction SilentlyContinue).Trim()
  $psGen = (Get-Content (Join-Path $ps.FullName 'STAGING.generator') -Raw -ErrorAction SilentlyContinue).Trim()
  if ($nodeGen -ne 'build-skills-pack.mjs' -or $psGen -ne 'Build-SkillsPack.ps1') {
    throw "Staging generator markers missing or wrong for $tag (node='$nodeGen', ps='$psGen') — rebuild with Node and PowerShell separately"
  }
    $nmap = Get-RelFiles $node.FullName
    $nmap.Remove('STAGING.generator') | Out-Null
    $pmap = Get-RelFiles $ps.FullName
    $pmap.Remove('STAGING.generator') | Out-Null
    $all = ($nmap.Keys + $pmap.Keys) | Sort-Object -Unique
    $diff = @()
    foreach ($k in $all) {
        $n = $nmap[$k]; $p = $pmap[$k]
        if ($null -eq $n) { $diff += "only node: $k"; continue }
        if ($null -eq $p) { $diff += "only ps: $k"; continue }
        if ($n -ne $p) { $diff += "content: $k" }
    }
    if ($diff.Count) {
        Write-Host "MISMATCH $tag ($($diff.Count) differences):"
        $diff | Select-Object -First 30 | ForEach-Object { Write-Host "  $_" }
        exit 1
    }
    Write-Host "OK $tag — $($all.Count) files match (node=$($node.Name), ps=$($ps.Name))"
}
Write-Host 'Compare-SkillsPackStaging: all compared variants match'