# Graftcode AI — Usage guide

## New project, no Graftcode yet

1. Install [AI_QUICKSTART](AI_QUICKSTART.md).
2. Ask the agent to implement backends as **plain modules** hosted with `gg`, not REST controllers.
3. While coding: regenerate contracts with `gg --graftOnly`.
4. When the app must accept real calls: agent should ask **Docker vs local `gg`** if you did not say.

## Existing graft consumer

- Point the agent at your Vision URL or graft package name.
- Expect it to read `/libraries` and install lines from `/npm` or `/nuget` — not guess GUIDs.
- For auth from browser: HTTP/2 + headers (router policy).

## Cross-language

Load intent “call my Java service from Node” — agent should use cross-language skill + type compatibility docs.

## Documentation gaps

If the agent does not know a flag or runtime pair, it should run **documentation-discovery** workflow (docs.graftcode.com + gateway README).

## Updating instructions

Re-run `install-graftcode-ai.ps1` or refresh `grft get rules` and replace skills folder.

## Agent differences

| Agent | Rules | Skills |
|-------|-------|--------|
| Cursor | `.cursor/rules` | `.cursor/skills` (Agent Skills) |
| Claude Code | `CLAUDE.md` / rules path from CLI | Copy skills if tool supports; else rely on rules |
| Copilot | Per `grft get rules copilot` | Often rules-only |
| Windsurf | `.windsurf/rules` | Verify skill support; expect router truncation |

## Graftcode team vs product users

This package targets **product users** (A/B). Internal GMA/GPMG/GCG rules live in team `cursor-rules` — do not mix into consumer installs.