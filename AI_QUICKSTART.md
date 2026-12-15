# Graftcode AI — Quickstart (developer)

Get an AI coding agent to use Graftcode correctly in **your** repo (Cursor-first).

## Prerequisites

- A project repo (any supported runtime)
- [Graftcode CLI](https://docs.graftcode.com) optional: `grft get rules` installs **rules only**
- Clone or download **this** `graftcode` folder from `skills-and-rules` if you need skills today

## 1. Install rules + skills (recommended)

From PowerShell, with a local checkout of `skills-and-rules/graftcode`:

```powershell
cd skills-and-rules\graftcode\rules
npm run build

cd ..
.\scripts\install-graftcode-ai.ps1 -TargetProject C:\path\to\your-project
```

**CLI bundle (Cursor):**

```powershell
$env:GRFT_BUNDLE_SOURCE = "C:\path\to\skills-and-rules\graftcode"
cd C:\path\to\your-project
& $env:GRFT_BUNDLE_SOURCE\cli\get.ps1 get ai cursor
node $env:GRFT_BUNDLE_SOURCE\scripts\validate-installed-layout.mjs (Get-Location)
```

**Rules only** (no skills):

```powershell
cd C:\path\to\your-project
grft get rules cursor
```

Then copy `skills/` manually into `.cursor/skills/` including `_shared`.

**Maintain pack (before release):**

```powershell
cd C:\path\to\skills-and-rules\graftcode
node scripts/validate-skills.mjs
node scripts/validate-package.mjs
node scripts/build-ai-manifest.mjs
node scripts/build-skills-pack.mjs
node scripts/build-skills-pack.mjs --openbot
```

## 2. Verify

```powershell
node skills-and-rules\graftcode\scripts\validate-installed-layout.mjs C:\path\to\your-project
```

Open the project in Cursor. Confirm `.cursor/rules` contains `graftcode-router.mdc` and `.cursor/skills` contains `_shared`.

## 3. New agent chat

You do **not** need to say “use skill X”. Describe your task in plain language.

**First prompt example:**

> I have a .NET class library with business logic. I want other services to call it without maintaining a REST API. What should I change and how do I host it?

Expect: Graftcode module approach, `--graftOnly` while editing, ask Docker vs local `gg` before hosting.

## 4. When something fails

Use prompts from [AI_PROMPT_EXAMPLES.md](AI_PROMPT_EXAMPLES.md) or ask the agent to follow troubleshooting for install/connection errors.

## 5. Update

Re-run `install-graftcode-ai.ps1` after pulling a newer `graftcode` branch.

More detail: [AI_INSTALLATION_GUIDE.md](AI_INSTALLATION_GUIDE.md), [AI_USAGE_GUIDE.md](AI_USAGE_GUIDE.md).