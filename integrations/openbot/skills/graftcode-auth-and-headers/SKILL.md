---
name: graftcode-auth-and-headers
description: "Authenticate Graftcode calls: headers vs parameters, GraftConfig.setHeaders and invokeWithHeaders, RequestContext on the Receiver with gg --useContext=1, browser WebSocket limits, HTTP/2 and local TLS for h2c, Project Key vs call credentials. Use when a graft call needs JWT, API key, tenant or correlation id."
---

# Authentication, headers, and request context

Read [Shared product policies](../graftcode-shared/AGENT_SKILL_RULES.md) and [trust and sources](../graftcode-shared/references/trust-and-sources.md) first.

## Four separate concerns

1. **Transport encryption** — TLS/WSS at ingress; callers use `wss://` or HTTPS `/h2`.
2. **Invocation auth** — proven and enforced **inside the Receiver** before business logic.
3. **Registry access** — who may install the graft (portal / project key).
4. **Surface control** — `--types`, `--methods` on `gg`.

The **Project Key** identifies the gateway/registry. It does **not** authorize an individual call.

## Default: headers, not method parameters

1. Caller: `GraftConfig.setHeaders({...})` or `invokeWithHeaders(() => …, {...})`.
2. Gateway forwards headers when started with **`--useContext=1`**.
3. Receiver reads `RequestContext.current` / `.Current` / `.current()` and validates before work.

Keep public signatures business-only (`getInvoice(invoiceId)`).

Packages: Node `graftcode-context`, .NET `Graftcode.Context`, Python `graftcode-context`, PHP `graftcode/graftcode-context`, Ruby `graftcode-context`, JVM `com.graftcode:graftcode-context`. Copy exact API names from docs for your language.

## Browser callers

WebSocket handshakes cannot carry custom headers from the browser. For stateless browser + tokens: use **HTTP/2**, not WS.

**Gateway:** `gg --modules <module> --useContext=1 --http2Server=1 --http2Port <port> --corsAllowedOrigins=*` (tighten origins in production).

**Caller:** `GraftConfig.host = "https://<host>:<port>/h2"` (path always ends in `/h2`), `stateless = true`, then `setHeaders`.

**Local dev:** browser needs TLS; gateway `/h2` is usually **h2c**. Terminate TLS in a local HTTPS reverse proxy and point `host` at the proxy.

**Exception:** stateful browser WebSocket may require passing tokens as method arguments (documented router exception).

## Checklist

- Secrets only via env/secret store — never committed or logged.
- Receiver fails closed on missing/invalid credentials.
- Do not pass fake `--projectKey` to `gg`.

## Runtime specifics

See [runtime index](../graftcode-shared/references/runtime-index.md) (e.g. .NET JWT `sub` remapping in [runtime-dotnet](../graftcode-shared/references/runtime-dotnet.md)).

## Gaps

Copy browser and Vision snippets from the live gateway after `GET /npm` or `/libraries`. HTTP/2 `setConfig` connection strings: verify per Caller runtime.

## Related skills

`graftcode-install-use-graft`, `graftcode-expose-service`, `graftcode-troubleshoot`.