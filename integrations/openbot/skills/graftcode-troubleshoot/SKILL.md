---
name: graftcode-troubleshoot
description: Diagnose Graftcode graft generation, package install, and invocation failures—HTTP 422, registry GUID, npm 500, connection errors, JwtToken projectKey, and Vision readiness. Use when grafting or graft calls fail or behave unexpectedly.
metadata:
  version: "1.0"
---

# Troubleshoot Graftcode

Read [Shared product policies](../graftcode-shared/AGENT_SKILL_RULES.md) first.

Start with the official index: https://docs.graftcode.com/troubleshooting

Always capture: Gateway version, Receiver/Caller runtimes, full **error message**, and whether mode is `--graftOnly` vs hosted.

## Symptom → first checks

| Symptom | Check |
|---------|--------|
| HTTP **422** / framework type | Public method uses non-portable type—see type matrix; flatten to DTO/array |
| `JwtToken decode failed` / projectKey | Remove bogus `--projectKey`; use real portal key or omit |
| npm **500** installing two `@graft` | Separate installs per GUID registry |
| npm **404** `@graft` | Wrong registry; use Vision command; check `.npmrc` |
| Cannot reach `/npm` | Gateway not ready—poll route; wrong port (Vision on WS `--port`) |
| `--graftOnly` but need contract | Expected—grep install from log, not `/npm` |
| Browser auth fails | WS cannot send headers—use `/h2` + TLS proxy (local) |
| `Connection specific headers forbidden` | h2c proxy must strip hop-by-hop headers (TS rule) |
| Stale types after reinstall | Restart dev server; hard refresh |
| Wrong method/DTO names | `GET /libraries` grep—never trial-compile guessing |
| Gradle/Maven resolve fail | Vision `/maven` line stale—re-poll; one graft per GUID install |
| `inmemory` but remote expected | Precedence: env/json beat code—audit `GRAFT_CONFIG` / `graftcode-config.json` |
| Hypertube / graft pipeline 404 | External install path—trace GPMG name → GPGE blob (portal pipelines) |
| Types differ after regen | Rebuild producer → reinstall graft in every consumer; no patching artifacts |

## Process

1. Classify Receiver vs Caller failure.
2. Read error text literally—map to limitations table.
3. Verify Vision install command still current (GUID rotation).
4. Reproduce in **target** project with minimal call.
5. If doc gap → `graftcode-documentation-discovery`.

## Do not

- Randomly toggle flags without mapping to docs/README.
- Hand-edit `node_modules/@graft/*` or installed nupkg/wheel.
- Create throwaway projects to debug naming.

## Logs

Redirect long builds/installs to files; read tails only (router token discipline).