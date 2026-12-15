# Graftcode Agent Skills

Procedural skills complement **[rules](../rules/)** (policy + language contracts). Format: [Agent Skills](https://agentskills.io/specification).

## Skills

| Folder | Use when |
|--------|----------|
| [graftcode-documentation-discovery](graftcode-documentation-discovery/) | Missing syntax, unsupported tech, unknown errors, doc vs local conflict |
| [graftcode-onboarding](graftcode-onboarding/) | First-time Graftcode, evaluating fit, explaining Receiver/Caller |
| [graftcode-plan-integration](graftcode-plan-integration/) | Connect systems, migrations, numbered plan before coding |
| [graftcode-expose-service](graftcode-expose-service/) | Host `gg`, publish UGM, Docker vs local |
| [graftcode-install-use-graft](graftcode-install-use-graft/) | Install graft package, configure `GraftConfig`, call methods |
| [graftcode-cross-language-integration](graftcode-cross-language-integration/) | Receiver→Caller direction, types, testing pairs |
| [graftcode-troubleshoot](graftcode-troubleshoot/) | 422, registry, connection, npm GUID issues |

Shared references: [_shared/references](_shared/references/).

## Install in Cursor

Preferred: `../scripts/install-graftcode-ai.ps1 -TargetProject <your-app>` (copies rules + entire `skills/` including `_shared`).

Manual: copy each skill folder into `.cursor/skills/` and always copy `_shared` to `.cursor/skills/_shared`.

Validate locally:

```bash
node ../scripts/validate-skills.mjs
```