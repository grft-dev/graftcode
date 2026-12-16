---
name: graftcode-expose-service
description: Expose a Graftcode Receiver—build the module, run gg with graftOnly while iterating, host with Docker or local gg, publish UGM, and obtain install commands from Vision. Use when grafting, hosting, exposing backend methods, or publishing a service to Graftcode Gateway.
compatibility: Requires ability to build the Receiver runtime (.NET, Node, JVM, Python, PHP, Ruby) and optionally run Docker or download gg.
metadata:
  version: "1.0"
---

# Expose a Graftcode Receiver

Read [Shared product policies](../graftcode-shared/AGENT_SKILL_RULES.md) first. For exact `--runtime` / `--modules` paths, use [runtime index](../graftcode-shared/references/runtime-index.md) (e.g. [runtime-dotnet](../graftcode-shared/references/runtime-dotnet.md)).

## Preconditions

- Public surface = **plain methods** (prefer static/stateless); no controllers/routes as contract.
- Types follow [type compatibility](https://docs.graftcode.com/reference/type-compatibility-matrix).
- Ask user **Docker vs local `gg`** before scaffolding hosting—do not assume.

## While building (default)

```bash
# Examples — copy --runtime/--modules from language rule
gg --modules ./MyService.dll --graftOnly
gg --runtime nodejs --modules ./services/pricing --graftOnly
```

- No Vision routes; capture install line: redirect stdout → file, `grep grft.dev`.
- Never pass a fake `--projectKey` (JWT decode failure).
- One producer module per `gg` invocation.

## When calls must actually run

Full gateway (no `--graftOnly`). Hosting options:

**Local `gg`:** build output folder → `iwr grft.dev/get/gg | iex` or `curl -fsSL grft.dev/get/gg | sh` → run `gg` with `--modules`. Unique `--port` / `--http2Port` per concurrent service.

**Docker:** quiet `gg.deb` fetch (`wget -q`), publish ports, poll `/npm` or `/nuget` on mapped WS port until 200.

Readiness = HTTP route 200, **not** full docker logs (see router **Token discipline**).

## Outputs to copy (never guess)

From Vision or `gg` logs:

- Install command per ecosystem
- Package name and version
- `GraftConfig.host` / connection hints
- For browser + auth headers: HTTP/2 + CORS flags per gateway README and TS language rule

## Queue / plugin architectures

If architecture uses RabbitMQ, Service Bus, etc., use **communication plugins** (`gg --config <plugin.json>`)—do not replace the broker with direct WS calls. See router **Building & converting systems** and https://github.com/grft-dev/graftcode-plugins

## After contract changes

Rebuild Receiver → `gg --graftOnly` → reinstall graft in every Caller. Never edit installed graft artifacts.

## Deeper reference

- [vision-and-ugm](../graftcode-shared/references/vision-and-ugm.md)
- [documentation-index](../graftcode-shared/references/documentation-index.md)