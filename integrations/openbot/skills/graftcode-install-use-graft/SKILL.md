---
name: graftcode-install-use-graft
description: Install a generated Graft from Vision/npm/nuget/pypi commands, configure GraftConfig host and headers, and call Receiver methods from a Caller project. Use when consuming grafts, integrating generated @graft packages, or wiring frontend/backend over Graftcode.
metadata:
  version: "1.0"
---

# Install and use a Graft

## Source of truth

1. User's running Gateway: `GET /npm`, `/nuget`, `/pypi`, …
2. UGM at `/libraries` for method and field names
3. Installed package exports (`index` / main module)—read **only** what you use

Never guess registry GUID, package name, or import path.

Read `../graftcode-shared/AGENT_SKILL_RULES.md` first.

## Public registry bases (published Grafts — shapes only)

| Ecosystem | Registry base |
|-----------|----------------|
| npm, NuGet, Composer, RubyGems | `https://grft.dev/` |
| Maven / Gradle | `https://grft.dev/maven2/` |
| pip | `https://grft.dev/simple/` |

Private / per-gateway installs still use the **full line** from Vision (`<GUID>__free` etc.).

## Install (npm example)

Copy the **exact** line from Vision. Install **one graft per registry GUID** in separate commands when multiple services exist (combined install can 500).

Pin scoped registry when needed, e.g. `.npmrc`:

```ini
@graft:registry=https://grft.dev/<GUID>__free/
```

After install, prefer reinstall from lockfile; avoid plain `npm install` that resolves `@graft` from npmjs.

Restart dev servers after graft upgrades (Vite/Next cache `node_modules`).

**npm `EALLOWREMOTE`:** If install is blocked, inspect `npm config get allow-remote`. Verify tarball with `npm view <pkg>@<ver> dist.tarball --registry <vision-registry>`. Do not bypass org policy without explicit user approval.

Set `GraftConfig` **before** the first call—defaults are `inmemory` / stateful, which fails for remote Receivers.

## JVM (Maven / Gradle)

1. `GET /libraries` on the producer gateway for signatures and DTO field names.
2. Copy the **Maven** install line from Vision or `GET /maven` (never hand-build `grft.dev/maven2/` URLs).
3. Add repository + dependency exactly as printed; rebuild Caller after graft upgrade.
4. Runtime details: [runtime-java](../graftcode-shared/references/runtime-java.md) and [runtime-kotlin](../graftcode-shared/references/runtime-kotlin.md).

## Configuration precedence

When switching hosts or modules, respect order (**highest wins**):

1. `<graft-name>-config` env (connection string)
2. `graftcode-config` env
3. Per-graft `*-config.json|.yaml|.txt`
4. `graftcode-config.json|.yaml|.txt`
5. Programmatic `GraftConfig` / `setConfig`
6. Generated package default (`inmemory`, stateful)

Set configuration **before** the first call. Full mode matrix → skill **graftcode-switch-execution-mode**.

## Configure Caller

```ts
// Shape only — copy host from Vision
GraftConfig.host = "wss://<host>/ws"; // or https://<host>:<port>/h2 for browser headers
GraftConfig.stateless = true;          // default for UI read paths
```

Auth tokens: `GraftConfig.setHeaders` / `invokeWithHeaders` — **not** method parameters (except browser stateful WS exception per router).

Browser + JWT: prefer **HTTP/2** endpoint (`https://…/h2`) + local TLS proxy for h2c; see [runtime-typescript-node-nextjs](../graftcode-shared/references/runtime-typescript-node-nextjs.md) and skill **graftcode-auth-and-headers**.

## Call pattern

1. Import generated types from the **installed** package path shown in Vision.
2. `await` only the **service method** (network boundary).
3. In stateless mode, DTO getters are synchronous—do not `await` accessors; bind generated objects directly (TS rule).

## In-process (`inmemory`)

`GraftConfig.host = "inmemory"` only when user wants monolith merge—copy Receiver build into Caller deployment; do not use to fake microservices during conversions.

## Private / portal packages

- Project Key from https://portal.graftcode.com when stable registry identity is required.
- Do not commit keys; use env/config injection.
- Enterprise features: follow portal/docs—do not invent licensing APIs.

## Verification

Smoke test **inside the real Caller repo** (`scripts/smoke.mjs`), not a throwaway project.

## Troubleshooting

If install or call fails → skill `graftcode-troubleshoot`.