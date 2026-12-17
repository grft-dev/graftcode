# Install Graftcode AI rules + skills into a target project (Cursor-first).
param(
    [Parameter(Mandatory = $true)]
    [string]$TargetProject,
    [ValidateSet('cursor', 'claude', 'all-cursor-skills')]
    [string]$Ide = 'cursor',
    [ValidateSet('Full', 'SkillAware', 'Recommended')]
    [string]$RulesProfile = 'Recommended',
    [string]$SourceRoot = (Join-Path $PSScriptRoot '..')
)

$ErrorActionPreference = 'Stop'
if ($RulesProfile -eq 'Recommended') { $RulesProfile = 'SkillAware' }
$SourceRoot = (Resolve-Path $SourceRoot).Path
$TargetProject = (Resolve-Path $TargetProject).Path

function Copy-Tree($From, $To) {
    if (-not (Test-Path $From)) { throw "Missing source: $From" }
    if (-not (Test-Path $To)) { New-Item -ItemType Directory -Path $To -Force | Out-Null }
    Get-ChildItem -Path $From -Force | ForEach-Object {
        $dest = Join-Path $To $_.Name
        if ($_.PSIsContainer) { Copy-Tree $_.FullName $dest }
        else { Copy-Item $_.FullName $dest -Force }
    }
}

function Remove-GraftcodeRules($RulesDst) {
    if (-not (Test-Path $RulesDst)) { return }
    Get-ChildItem -Path $RulesDst -Filter 'graftcode-*' -File | Remove-Item -Force
}

if ($Ide -eq 'cursor') {
    if ($RulesProfile -eq 'SkillAware') {
        $rulesSrc = Join-Path $SourceRoot 'rules\SkillAware\Cursor\.cursor\rules'
    } else {
        $rulesSrc = Join-Path $SourceRoot 'rules\Cursor\.cursor\rules'
    }
    if (-not (Test-Path $rulesSrc)) {
        $hint = if ($RulesProfile -eq 'SkillAware') { 'npm run build:rules:skill-aware' } else { 'cd rules && npm run build' }
        Write-Host "Rules missing; run: $hint" -ForegroundColor Yellow
        throw "Missing $rulesSrc"
    }
    $rulesDst = Join-Path $TargetProject '.cursor\rules'
    if (-not (Test-Path $rulesDst)) { New-Item -ItemType Directory -Path $rulesDst -Force | Out-Null }
    Remove-GraftcodeRules $rulesDst
    Copy-Tree $rulesSrc $rulesDst
    Write-Host "Installed $RulesProfile rules -> $rulesDst"
}

$skillsSrc = Join-Path $SourceRoot 'skills'
$skillsDst = Join-Path $TargetProject '.cursor\skills'
if (Test-Path $skillsDst) { Write-Host "Merging skills into existing $skillsDst" -ForegroundColor DarkYellow }
Copy-Tree $skillsSrc $skillsDst
Write-Host "Installed skills -> $skillsDst"

$agentsSrc = Join-Path $SourceRoot 'AGENTS.md'
$agentsDst = Join-Path $TargetProject 'AGENTS.md'
if (Test-Path $agentsDst) {
    Write-Host "AGENTS.md already exists — merge routing from:" $agentsSrc -ForegroundColor DarkYellow
} else {
    Copy-Item $agentsSrc $agentsDst
    Write-Host "Installed AGENTS.md"
}

Write-Host ""
Write-Host "Verify: node $SourceRoot\scripts\validate-installed-layout.mjs $TargetProject" -ForegroundColor Cyan
Write-Host "Rules-only (no skills): copy rules\Cursor only, or grft get rules cursor" -ForegroundColor Cyan
Write-Host "Skills-only: omit rules install; use skills tree or OpenBot pack ZIP" -ForegroundColor Cyan