# Graftcode AI — Installation guide

## Three ways to work

| Mode | Install | Best for |
|------|---------|----------|
| **Rules-only** | `grft get rules <ide>` | Persistent policy + language contracts in the IDE |
| **Skills-only** | OpenBot ZIP or copy `skills/` (with `_shared`) | Explicit Graftcode tasks without rules |
| **Rules + Skills** | `install-graftcode-ai.ps1` or rules + full `skills/` | Routing in rules, procedures in skills |

Before packing skills: `npm run build:knowledge` (syncs `product-policies.md` → `AGENT_SKILL_RULES.md` and language rules → `runtime-*.md`).

**Skill-aware rules (with skills):** `npm run build:rules:skill-aware` → `rules/SkillAware/`. **Full rules** (`cd rules && npm run build`) stay the rules-only default and match `grft get rules`.

## What gets installed

| Artifact | Path (Cursor) | Purpose |
|----------|---------------|---------|
| Router + language rules | `.cursor/rules/graftcode-*.mdc` | Always-on policy and contracts |
| Agent Skills | `.cursor/skills/<skill>/SKILL.md` | On-demand procedures |
| Shared references | `.cursor/skills/_shared/references/*.md` | Docs index, UGM, runtimes |
| Shared skill rules | `.cursor/skills/_shared/AGENT_SKILL_RULES.md` | Short rules for every skill |
| AGENTS.md | project root | Routing table (optional) |

## Methods

### A. `install-graftcode-ai.ps1` (full bundle)

Requires built Cursor rules (`cd rules && npm run build`).

```powershell
.\scripts\install-graftcode-ai.ps1 -TargetProject <absolute-path>
```

Default `-RulesProfile Recommended` installs skill-aware rules + skills (same as internal `SkillAware`). Use `-RulesProfile Full` for full always-on rules plus skills.

- Merges into existing `.cursor/skills` (overwrites files with same names).
- If `AGENTS.md` exists, script warns — merge routing table by hand.

### B. `grft get ai-bundle cursor`

Installs **SkillAware** Cursor rules + skills + `AGENTS.md` (from `main` on GitHub, or from `GRFT_BUNDLE_SOURCE` when set). Same pairing as **Method A** default. For **Full** rules with skills, use `install-graftcode-ai.ps1 -RulesProfile Full`.

### C. `grft get rules <ide>`

Supported IDEs: cursor, claude, copilot, windsurf, continue, cline, aider (see CLI menu).

- Fetches from `https://raw.githubusercontent.com/grft-dev/graftcode/refs/heads/main/rules/...`
- **Skills are not included** — use `grft get ai-bundle cursor` or Method A.
- May overwrite prior `graftcode-*.mdc` files in IDE-specific paths.

### D. Skills Pack ZIP (OpenBot / offline)

**Knowledge generation requires Node.js** (`npm run build:knowledge`). Pack ZIPs can be built with **npm** or **PowerShell** from the committed/generated `skills/` tree.

#### npm (full gate)

```powershell
cd <graftcode-repo-root>
npm run build:knowledge
npm run build:pack              # dist/graftcode-skills-pack.zip
npm run build:pack:openbot      # dist/graftcode-skills-pack-openbot.zip
npm run validate:clean          # optional product tree hygiene scan
```

`prebuild:pack*` runs `build:knowledge`, `validate:knowledge-fresh`, and `validate:package`.

#### PowerShell (pack only, no Node for ZIP step)

After `skills/` and `skills/_shared/.knowledge-artifacts.json` are up to date:

```powershell
cd <graftcode-repo-root>
.\scripts\Build-SkillsPack.ps1                  # Canonical → dist/graftcode-skills-pack.zip
.\scripts\Build-SkillsPack.ps1 -Target OpenBot   # OpenBot → dist/graftcode-skills-pack-openbot.zip
```

Shared pack config: `scripts/skills-pack.config.json`. Maintainer equivalence check (Node vs PS staging trees): `.\scripts\Compare-SkillsPackStaging.ps1` after building both generators.

- **Canonical ZIP:** `skills/` tree including `_shared/` — use for Cursor-style layout.
- **OpenBot ZIP:** pack index `SKILL.md` + `skills/graftcode-*/SKILL.md` + shared **`skills/graftcode-shared/`** (OpenBot installs each child as a sibling under `.agents/skills/` — not `skills/_shared/`). Build runs layout validation (Node `validate-openbot-install-layout.mjs` or equivalent checks in `Build-SkillsPack.ps1`). This is a **simulation** of OpenBot’s `packChildren` / `skillFolders` logic, not a substitute for installing the ZIP inside the OpenBot app.

### E. Manual

1. Copy `rules/Cursor/.cursor/rules/*` → your `.cursor/rules/`
2. Copy entire `skills/` → your `.cursor/skills/` (**must include `_shared`**)

## Conflicts with existing AI config

| Situation | Action |
|-----------|--------|
| Existing `AGENTS.md` | Append Graftcode table from this repo’s `AGENTS.md` |
| User custom `.cursor/rules` | Keep both; Graftcode files are prefixed `graftcode-` |
| Duplicate router policy | Remove duplicate Graftcode copies — one router source |
| Claude `CLAUDE.md` | `grft get rules claude` writes/updates per CLI — review merge |

## Verification checklist

- [ ] `node scripts/validate-package.mjs` exits 0
- [ ] `validate-installed-layout.mjs` exits 0
- [ ] `.cursor/skills/_shared/references/documentation-index.md` exists
- [ ] New chat: agent prefers Graftcode module over REST for “build an API” (see P01 in AI_PROMPT_EXAMPLES.md)

## Uninstall

Delete:

- `.cursor/rules/graftcode-*`
- `.cursor/skills/graftcode-*`
- `.cursor/skills/_shared`
- Graftcode section in `AGENTS.md` if you added it

## Limitations (current)

- Windsurf may truncate rules >12k chars (router still exceeds limit).
- Skills discovery depends on the IDE (Cursor: supported; others: verify).
- `grft get rules` tracks `main` — feature-branch skills require local install script until merge.