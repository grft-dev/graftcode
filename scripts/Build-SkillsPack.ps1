#Requires -Version 5.1
<#
.SYNOPSIS
  Build Graftcode Skills Pack ZIP without Node.js (packages committed generated skills/ tree).

.DESCRIPTION
  Does NOT run build:knowledge — run `npm run build:knowledge` first when canonical sources changed.
  Validates generated artifacts via skills/_shared/.knowledge-artifacts.json and pack layout checks.

.PARAMETER Target
  Canonical (default) or OpenBot layout.
#>
param(
    [ValidateSet('Canonical', 'OpenBot')]
    [string]$Target = 'Canonical',
    [string]$SourceRoot = (Join-Path $PSScriptRoot '..')
)

$ErrorActionPreference = 'Stop'
$SourceRoot = (Resolve-Path $SourceRoot).Path
$SkillsRoot = Join-Path $SourceRoot 'skills'
$DistDir = Join-Path $SourceRoot 'dist'
$CfgPath = Join-Path $PSScriptRoot 'skills-pack.config.json'
$Cfg = Get-Content $CfgPath -Raw | ConvertFrom-Json

function Get-Sha256Text([string]$Text) {
    $norm = $Text -replace "`r`n", "`n"
    $bytes = [System.Text.Encoding]::UTF8.GetBytes($norm)
    $hash = [System.Security.Cryptography.SHA256]::Create().ComputeHash($bytes)
    -join ($hash | ForEach-Object { $_.ToString('x2') })
}

function Read-Utf8Text([string]$Path) {
    [System.IO.File]::ReadAllText($Path, [System.Text.UTF8Encoding]::new($false))
}

function Get-FileSha256([string]$Path) {
    Get-Sha256Text (Read-Utf8Text $Path)
}

function Test-KnowledgeArtifactsStamp {
    $stampPath = Join-Path $SourceRoot ($Cfg.knowledgeStampFile -replace '/', '\')
    if (-not (Test-Path $stampPath)) {
        throw "Missing $stampPath — run: npm run build:knowledge (requires Node.js once)"
    }
    $stamp = Get-Content $stampPath -Raw | ConvertFrom-Json
    if (-not $stamp.canonicalSources) {
        throw ".knowledge-artifacts.json missing canonicalSources — run npm run build:knowledge"
    }
    $policyPath = Join-Path $SourceRoot ($Cfg.canonicalProductPolicies -replace '/', '\')
    if (-not (Test-Path $policyPath)) { throw "Missing canonical $policyPath" }
    if ((Get-FileSha256 $policyPath) -ne $stamp.canonicalSources.productPoliciesSha256) {
        throw "product-policies.md changed since last build:knowledge — run npm run build:knowledge"
    }
    $rulesDir = Join-Path $SourceRoot ($Cfg.canonicalRuntimeRulesDir -replace '/', '\')
    foreach ($prop in $stamp.canonicalSources.runtimeRules.PSObject.Properties) {
        $rulePath = Join-Path $rulesDir "$($prop.Name).md"
        if (-not (Test-Path $rulePath)) { throw "Missing canonical $rulePath" }
        if ((Get-FileSha256 $rulePath) -ne $prop.Value) {
            throw "rules/src/$($prop.Name).md changed since last build:knowledge — run npm run build:knowledge"
        }
    }
    $agentPath = Join-Path $SkillsRoot '_shared\AGENT_SKILL_RULES.md'
    $got = Get-FileSha256 $agentPath
    if ($got -ne $stamp.agentRulesSha256) {
        throw "AGENT_SKILL_RULES.md does not match .knowledge-artifacts.json — run npm run build:knowledge"
    }
    foreach ($prop in $stamp.runtimeRefs.PSObject.Properties) {
        $refPath = Join-Path $SkillsRoot "_shared\references\$($prop.Name)"
        if (-not (Test-Path $refPath)) { throw "Missing $refPath" }
        if ((Get-FileSha256 $refPath) -ne $prop.Value) {
            throw "$($prop.Name) stale vs stamp — run npm run build:knowledge"
        }
    }
}

function Test-PackageLayout {
    $errors = @()
    $manifestPath = Join-Path $SkillsRoot 'manifest.json'
    if (-not (Test-Path $manifestPath)) {
        $errors += 'Missing skills/manifest.json — run npm run build:knowledge'
    } else {
        try {
            $manifest = Get-Content $manifestPath -Raw | ConvertFrom-Json
            if (-not $manifest.files -or $manifest.files.Count -eq 0) {
                $errors += 'manifest.json files list is empty'
            }
        } catch {
            $errors += 'manifest.json is not valid JSON'
        }
    }
    $shared = Join-Path $SkillsRoot '_shared\AGENT_SKILL_RULES.md'
    if (-not (Test-Path $shared)) { $errors += 'Missing _shared/AGENT_SKILL_RULES.md' }
    foreach ($f in $Cfg.requiredReferences) {
        $p = Join-Path $SkillsRoot "_shared\references\$f"
        if (-not (Test-Path $p)) { $errors += "Missing references/$f" }
    }
    Get-ChildItem $SkillsRoot -Directory | Where-Object { $_.Name -notlike '_*' } | ForEach-Object {
        $skillName = $_.Name
        $skillMd = Join-Path $_.FullName 'SKILL.md'
        if (-not (Test-Path $skillMd)) { $errors += "${skillName}: missing SKILL.md"; return }
        $text = Read-Utf8Text $skillMd
        if ($text -match 'from_michal|GRAFTCODE_AI_|rules/src/') {
            $errors += "${skillName}: forbidden content in SKILL.md"
        }
        if ($text -notmatch 'AGENT_SKILL_RULES') { $errors += "${skillName}: must reference AGENT_SKILL_RULES" }
        [regex]::Matches($text, '\.\./_shared/references/([a-z0-9.-]+\.md)') | ForEach-Object {
            $ref = Join-Path $SkillsRoot "_shared\references\$($_.Groups[1].Value)"
            if (-not (Test-Path $ref)) { $errors += "${skillName}: broken ref $($_.Groups[1].Value)" }
        }
    }
    if ($errors.Count) { throw ($errors -join "`n") }
}

function Copy-TreeFiltered($From, $To, [string[]]$SkipDirNames = @()) {
    New-Item -ItemType Directory -Path $To -Force | Out-Null
    Get-ChildItem -Path $From -Force | ForEach-Object {
        if ($SkipDirNames -contains $_.Name) { return }
        $dest = Join-Path $To $_.Name
        if ($_.PSIsContainer) { Copy-TreeFiltered $_.FullName $dest $SkipDirNames }
        else { Copy-Item $_.FullName $dest -Force }
    }
}

function Write-Utf8NoBom([string]$Path, [string]$Content) {
    $norm = ($Content -replace "`r`n", "`n").TrimEnd("`n") + "`n"
    [System.IO.File]::WriteAllText($Path, $norm, [System.Text.UTF8Encoding]::new($false))
}

function Write-OpenBotShared($SkillsOut) {
    $sharedName = $Cfg.openbotSharedChild
    $dest = Join-Path $SkillsOut $sharedName
    Copy-TreeFiltered (Join-Path $SkillsRoot '_shared') $dest ($Cfg.openbotExcludeFromShared)
    $rulesPath = Join-Path $dest 'AGENT_SKILL_RULES.md'
    $rules = (Read-Utf8Text $rulesPath) -replace '\.\./_shared/references/', 'references/' -replace '\.\./_shared/', ''
    Write-Utf8NoBom $rulesPath $rules
    $skillMd = @"
---
name: $sharedName
description: "Internal Graftcode pack library (policies + runtime references). Not a user-facing workflow — procedure skills link here. Install the full graftcode skill pack."
disable-model-invocation: true
---

# Graftcode shared pack resources

Support files for the **graftcode** skill pack. Procedure skills read ``AGENT_SKILL_RULES.md`` and ``references/`` via relative paths — do not run this folder as a standalone task.
"@
    Write-Utf8NoBom (Join-Path $dest 'SKILL.md') $skillMd
}

function Rewrite-PoliciesForPackIndex([string]$Text) {
    $sharedName = $Cfg.openbotSharedChild
    return $Text `
        -replace '\.\./_shared/references/', "../$sharedName/references/" `
        -replace '\.\./_shared/', "../$sharedName/"
}

function Write-PackIndex($StagingRoot) {
    $policies = Rewrite-PoliciesForPackIndex (Read-Utf8Text (Join-Path $SkillsRoot '_shared\AGENT_SKILL_RULES.md'))
    $index = @"
---
name: $($Cfg.packSlug)
description: "Graftcode Agent Skills pack (complete): default-to-Graftcode for backends and integrations, Receiver/Caller workflows, Vision/UGM discipline, procedural skills. Use when the user builds services, connects apps across languages, hosts gg, installs grafts, auth/headers, MCP, messaging, or troubleshoots—even if they never say Graftcode."
---

# Graftcode Skills Pack

Install the **entire marketplace pack** (all ``graftcode-*`` skills install together). After OpenBot install, shared policies live in the **graftcode-shared** skill folder beside procedure skills.

## Implicit vs explicit

- **Explicit:** user names Graftcode → **graftcode-plan-integration** or the matching procedure skill.
- **Implicit:** backend/integration without REST → read **graftcode-shared/AGENT_SKILL_RULES.md**, then **graftcode-onboarding**.

## Skill routing

| Skill | When |
|-------|------|
| graftcode-onboarding | Fit check, Receiver vs Caller |
| graftcode-plan-integration | Connect systems, migration |
| graftcode-expose-service | Host ``gg``, graftOnly, Docker/local |
| graftcode-install-use-graft | Install graft, GraftConfig, calls |
| graftcode-cross-language-integration | Polyglot pairs |
| graftcode-auth-and-headers | JWT, API keys, HTTP/2 browser |
| graftcode-expose-mcp | MCP tools from public methods |
| graftcode-messaging-plugins | Broker/channel plugins |
| graftcode-switch-execution-mode | inmemory vs remote, precedence |
| graftcode-documentation-discovery | Unknown flags, doc gaps |
| graftcode-troubleshoot | Install/call failures |

Official docs: https://docs.graftcode.com/

---

$($policies.TrimEnd())
"@
    Write-Utf8NoBom (Join-Path $StagingRoot 'SKILL.md') $index
}

function Test-OpenBotInstallLayout([string]$StagingRoot) {
    $packSlug = $Cfg.packSlug
    $sharedChild = $Cfg.openbotSharedChild
    $skillPattern = '^[a-z0-9][a-z0-9-]{0,63}$'

    $files = @{}
    Get-ChildItem $StagingRoot -Recurse -File | ForEach-Object {
        $rel = $_.FullName.Substring($StagingRoot.Length + 1) -replace '\\', '/'
        $files[$rel] = $true
    }

    $children = @($files.Keys | Where-Object { $_ -match '^skills/([^/]+)/SKILL\.md$' } | ForEach-Object {
        if ($_ -match '^skills/([^/]+)/SKILL\.md$') {
            $c = $Matches[1]
            if ($c.StartsWith("$packSlug-") -and $c -match $skillPattern) { $c }
        }
    } | Sort-Object -Unique)

    if ($children -notcontains $sharedChild) {
        throw "OpenBot layout: missing pack child $sharedChild"
    }

    $linkRe = '\.\./([a-z0-9-]+)/([^\s`)]+)'
    foreach ($child in $children) {
        if ($child -eq $sharedChild) { continue }
        $skillPath = Join-Path $StagingRoot "skills\$child\SKILL.md"
        $text = Read-Utf8Text $skillPath
        foreach ($m in [regex]::Matches($text, $linkRe)) {
            $sibling = $m.Groups[1].Value
            if ($sibling -ne $sharedChild) { continue }
            $sub = $m.Groups[2].Value -replace '/', '\'
            $target = Join-Path $StagingRoot "skills\$sharedChild\$sub"
            if (-not (Test-Path $target)) {
                throw "OpenBot layout: $child links ../$sibling/$($m.Groups[2].Value) but file missing in pack"
            }
        }
    }
    $rulesPath = Join-Path $StagingRoot "skills\$sharedChild\AGENT_SKILL_RULES.md"
    if (Test-Path $rulesPath) {
        $rules = Read-Utf8Text $rulesPath
        if ($rules -match '\.\./_shared/') {
            throw 'graftcode-shared/AGENT_SKILL_RULES.md still uses ../_shared paths'
        }
    }
}

function Get-TreeStats($Dir) {
    $files = 0; $bytes = 0
    Get-ChildItem $Dir -Recurse -File | ForEach-Object { $files++; $bytes += $_.Length }
    return @{ files = $files; bytes = $bytes }
}

Test-KnowledgeArtifactsStamp
Test-PackageLayout

$stamp = (Get-Date).ToString('yyyy-MM-dd')
$tag = if ($Target -eq 'OpenBot') { 'openbot' } else { 'canonical' }
$staging = Join-Path $DistDir "_staging-ps-$stamp-$tag"
if (Test-Path $staging) { Remove-Item $staging -Recurse -Force }
New-Item -ItemType Directory -Path $staging -Force | Out-Null

if ($Target -eq 'OpenBot') {
    Write-PackIndex $staging
    $skillsOut = Join-Path $staging 'skills'
    Write-OpenBotShared $skillsOut
    $sharedName = $Cfg.openbotSharedChild
    Get-ChildItem $SkillsRoot -Directory | Where-Object { $_.Name -notlike '_*' } | ForEach-Object {
        $outDir = Join-Path $skillsOut $_.Name
        New-Item -ItemType Directory -Path $outDir -Force | Out-Null
        $text = (Read-Utf8Text (Join-Path $_.FullName 'SKILL.md')) -replace '\.\./_shared/', "../$sharedName/"
        $text = $text -replace '\[skills README\]\(\.\./README\.md\)', '[skills pack index](../graftcode/SKILL.md)'
        Write-Utf8NoBom (Join-Path $outDir 'SKILL.md') $text
    }
    Test-OpenBotInstallLayout $staging
} else {
    Copy-TreeFiltered $SkillsRoot (Join-Path $staging 'skills') @()
    $packMd = "# Graftcode Skills Pack ($stamp)`n`nContents: ``skills/`` directory — install entire tree (include ``_shared``).`n"
    Write-Utf8NoBom (Join-Path $staging 'PACK.md') $packMd
}

$zipName = if ($Target -eq 'OpenBot') { $Cfg.zipNames.openbot } else { $Cfg.zipNames.canonical }
$zipPath = Join-Path $DistDir $zipName
if (Test-Path $zipPath) { Remove-Item $zipPath -Force }
Compress-Archive -Path (Join-Path $staging '*') -DestinationPath $zipPath -Force

$stats = Get-TreeStats $staging
Write-Utf8NoBom (Join-Path $staging 'STAGING.generator') "Build-SkillsPack.ps1"

if ($Target -eq 'OpenBot') {
    $integrationsOpenbot = Join-Path $RepoRoot 'integrations\openbot'
    if (Test-Path $integrationsOpenbot) { Remove-Item $integrationsOpenbot -Recurse -Force }
    New-Item -ItemType Directory -Path $integrationsOpenbot -Force | Out-Null
    Get-ChildItem $staging -Force | Where-Object { $_.Name -ne 'STAGING.generator' } | ForEach-Object {
        Copy-Item $_.FullName (Join-Path $integrationsOpenbot $_.Name) -Recurse -Force
    }
    $readme = @'
# Graftcode OpenBot skill pack (generated)

Do not edit this tree by hand. Regenerate from repo root:

```bash
npm run build:pack:openbot
```

OpenBot Marketplace → Skills — paste:

`https://github.com/grft-dev/graftcode/tree/main/integrations/openbot`

After updates on `main`, regenerate and reinstall from the same URL (new commit).
'@
    Write-Utf8NoBom (Join-Path $integrationsOpenbot 'README.md') $readme
}

$meta = @{
    bundle           = $Cfg.bundle
    variant          = if ($Target -eq 'OpenBot') { 'openbot-graftcode-shared-child' } else { 'canonical-tree' }
    generator        = 'Build-SkillsPack.ps1'
    generatedAt      = $stamp
    zip              = $zipName
    zipBytes         = (Get-Item $zipPath).Length
    unpackedBytes    = $stats.bytes
    fileCount        = $stats.files
} | ConvertTo-Json -Depth 4
Set-Content -Path (Join-Path $DistDir 'graftcode-skills-pack.meta.json') -Value $meta -Encoding UTF8

Write-Host "Built $zipPath ($($stats.files) files, zip $((Get-Item $zipPath).Length) B, unpacked $($stats.bytes) B) [PowerShell]"