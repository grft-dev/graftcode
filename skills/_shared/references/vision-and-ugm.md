# Vision routes and UGM

When a Graftcode Gateway is running (local or remote), treat Vision HTTP routes on the **WS port** as machine-readable truth (gg v1.3.0+: same port as WebSocket listener—verify in logs).

## Routes

| Route | Purpose |
|-------|---------|
| `GET /libraries` | Full UGM JSON — method names, parameters, DTO fields |
| `GET /npm` | Exact npm install command |
| `GET /nuget` | Exact dotnet add package command |
| `GET /pypi` | Exact pip index-url install |
| `GET /maven` or Maven line in logs | Exact Maven/Gradle coordinates + repository URL |
| Composer / RubyGems routes | As printed in `gg` logs when those ecosystems are enabled |
| Vision settings / help output | Port map when multiple listeners (`--port`, `--http2Port`, TCP) |

Treat these as **inspection routes**—fetch them instead of decompiling modules or trial-compiling guessed names.

Root `/` is often a sign-in SPA shell—do not use for contracts.

## Hosted gateway readiness

Poll the ecosystem route you need (`/nuget`, `/npm`, `/pypi`, …) on the **WS `--port`** until HTTP 200. That response is both the readiness check and the current install command (GUID rotates without a real `--projectKey`).

## `--graftOnly` mode

No HTTP servers: **no** `/libraries` or `/npm` to poll. Capture install line from process output (`grep grft.dev`), not full logs.

## Reading UGM efficiently

1. `curl -sS .../libraries -o ugm.json`
2. Grep `STATIC_METHOD`, `INSTANCE_FIELD`, type names—never paste entire JSON into chat context.
3. Field names and imports must match UGM / installed package exports—never guess.

## External service probe

If user gives `https://host/`:

1. `GET https://host/libraries` — if UGM JSON, use graft install path.
2. Else try OpenAPI/Swagger — REST consumption allowed **only** for genuine external REST.
3. Else ask user—do not invent transport.