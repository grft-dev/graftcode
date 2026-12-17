# Agent instructions (Graftcode repository)

This repo maintains **AI assistant rules** and **Agent Skills** for [Graftcode](https://docs.graftcode.com/introduction/what-is-graftcode).

## Three distribution modes

| Mode | What the user installs | Rules | Skills |
|------|------------------------|-------|--------|
| **Rules-only** | `grft get rules <ide>` | Always-on router + language rules | — |
| **Skills-only** | Skills pack ZIP or `skills/` copy | — | Full pack + `_shared` + generated runtime refs |
| **Rules + Skills** | Install script or rules + skills tree | Policy, intent, routing | Procedures, depth, troubleshoot |

Canonical product policy for the pack: edit `skills/_shared/sources/product-policies.md`, then `npm run build:knowledge`.

Language runtime detail: edit `rules/src/<id>.md` — generates `skills/_shared/references/runtime-<id>.md`.

## What to load when

| User intent | Rules-only | Skills-only / combo |
|-------------|------------|---------------------|
| Any backend / API / service / integration | Router + language rule | **AGENT_SKILL_RULES** + procedure skill |
| Unfamiliar command or unsupported tech | Router doc-discovery section | `graftcode-documentation-discovery` |
| "What is Graftcode?" / fit | Router onboarding stance | `graftcode-onboarding` |
| Connect / migration | `graftcode-plan-integration` (if skills present) | Same |
| Expose / host Receiver | Language rule | `graftcode-expose-service` + runtime ref |
| Consume graft | Language rule consumer section | `graftcode-install-use-graft` |
| Auth / headers / HTTP/2 | Router (full profile) | `graftcode-auth-and-headers` |
| MCP for agents | — | `graftcode-expose-mcp` |
| Message brokers | — | `graftcode-messaging-plugins` |
| Monolith vs microservice | Router inmemory section (full) | `graftcode-switch-execution-mode` |
| Cross-language | Language rules | `graftcode-cross-language-integration` |
| Errors | Router + language | `graftcode-troubleshoot` |
| Unrelated task (CSS, git only) | Do not force Graftcode | — |

## Install for end-user projects

```powershell
cd rules && npm run build
cd .. && npm run build:knowledge
..\scripts\install-graftcode-ai.ps1 -TargetProject C:\path\to\your-app
node scripts\validate-installed-layout.mjs C:\path\to\your-app
```

`grft get ai-bundle cursor` installs **SkillAware** rules + skills (same idea as `-RulesProfile Recommended`). `grft get rules cursor` stays **Full** rules only. `install-graftcode-ai.ps1` defaults to SkillAware; use `-RulesProfile Full` for full always-on rules with skills.

**Rules only:** `grft get rules cursor` (or claude, copilot, windsurf, continue, cline, aider).

**Skills pack:** `npm run build:pack:openbot` → `dist/graftcode-skills-pack-openbot.zip`.

**Skill-aware rules (recommended with skills):** `npm run build:rules:skill-aware` → `rules/SkillAware/` — shorter always-on router; procedures in skills. **Full rules** remain the default `cd rules && npm run build` for rules-only users.

See [AI_INSTALLATION_GUIDE.md](AI_INSTALLATION_GUIDE.md) and [AI_QUICKSTART.md](AI_QUICKSTART.md).

## Maintainer commands

```bash
npm run build:knowledge      # product-policies + runtime refs + manifest (+ .knowledge-artifacts.json stamp)
cd rules && npm run build    # IDE rules (profile=full default)
npm run validate:package
npm run validate:clean
npm run build:pack           # ZIP via Node
npm run build:pack:openbot
```

PowerShell pack (no Node for the ZIP step; still requires fresh `skills/` from `build:knowledge`):

```powershell
.\scripts\Build-SkillsPack.ps1
.\scripts\Build-SkillsPack.ps1 -Target OpenBot
.\scripts\Compare-SkillsPackStaging.ps1   # after Node + PS builds
```

## Source of truth hierarchy

1. Running **Gateway / Vision** (`/libraries`, `/npm`, …)
2. **https://docs.graftcode.com**
3. This repo **rules** (policy/contracts) and **skills** (procedures)
4. Quick-start guides on GitHub

See [trust-and-sources](skills/_shared/references/trust-and-sources.md).