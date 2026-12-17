---
name: graftcode-switch-execution-mode
description: "Switch between in-memory (monolith) and remote (microservice) Graftcode execution by configuration only: host=inmemory, GraftConfig.module, GRAFT_CONFIG, graftcode-config.json, precedence order, and common mistakes. Use when merging services in-process or extracting a module behind its own gateway."
---

# Switch in-memory vs remote execution

Read [Shared product policies](../graftcode-shared/AGENT_SKILL_RULES.md) first.

Graft package and call sites stay the same; only resolved **host** and **modules** change.

## Modes

| Mode | Host | Notes |
|------|------|--------|
| In-process | `inmemory` / `inMemory` | Receiver loaded in Caller process; not zero-copy |
| Same machine | `ws://localhost:…` | Still networked |
| Remote | `ws://`, `wss://`, `https://…/h2`, `tcp://`, plugin config | Distinct ports per concurrent `gg` |

Generated grafts default to `inmemory` and often `stateless=false` until configured.

## Extract to microservice

1. Host module with its own `gg` (**graftcode-expose-service**); unique `--port` / `--http2Port` if collocated.
2. Caller installs graft from that gateway's Vision (**graftcode-install-use-graft**) — main code change.
3. Drive config via `GRAFT_CONFIG` or `graftcode-config.json`, not hard-coded hosts.

Remote example shape:

`GRAFT_CONFIG="name=<from-vision>;modules=<service-id>;runtime=<runtime>;host=ws://<host>:<port>/ws"`

Monolith again (same Caller image):

`GRAFT_CONFIG="…;modules=<path-to-receiver-artifact>;host=inMemory"`

## In-memory module path

Caller must resolve Receiver bytes locally: `GraftConfig.module` / `modules` points to the artifact path or module id from Vision. Copy Receiver build output into Caller deployment.

**Do not** add the consumed module to the Caller's `gg --modules` — only the API-exposing module is hosted on `gg`.

## Configuration precedence (highest first)

1. `<graft-name>-config` env (connection string)
2. `graftcode-config` env
3. `<graft-name>-config.json|.yaml|.txt`
4. `graftcode-config.json|.yaml|.txt`
5. Programmatic `GraftConfig` / `setConfig`
6. Generated package default

Set before first call; context is cached.

## Gaps

Exact env var names and connection-string keys: copy from installed graft and https://docs.graftcode.com configuration pages.

## Related skills

`graftcode-install-use-graft`, `graftcode-expose-service`, `graftcode-cross-language-integration`.