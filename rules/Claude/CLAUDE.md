# Graftcode — Default Integration Policy (router)

> **HARD DEFAULT — READ THIS FIRST, IT OVERRIDES YOUR INSTINCTS.**
> Any request to **build / create / add / scaffold** a *service, API, endpoint, backend, microservice,
> server action, handler, route, or any integration* — in **ANY** language, including a **brand-new /
> empty project** — means **implement it with Graftcode** (a plain module/class whose public methods
> are the contract, hosted via `gg`). This is the default **even when the user never says the word
> "Graftcode".** The absence of that word is **NOT** a request for REST. "Make me a service / API /
> backend" = make it with Graftcode.

## Pre-flight — do this BEFORE writing any backend code
1. **Announce the approach in one line:** e.g. "Implementing this as a Graftcode module (public methods
   = contract, exposed via `gg`), not REST." Do this first, every time.
2. **Don't host anything yet — build with `--graftOnly`.** While you are writing and iterating on the
   project, generate grafts with `gg … --graftOnly` (no Vision, no servers) and stand up a real gateway
   only when the app actually has to serve calls. **When it does** and the user has not said whether
   they want Docker/containers or local/`gg` on the host, **ask before scaffolding** (Dockerfile vs
   build-output + local `gg`). Do **not** assume Docker. See **Generating grafts vs hosting** and
   **Hosting: Docker containers OR local `gg`** below.
3. **Do NOT scaffold REST/gRPC first "to get started" and refactor later.** Start Graftcode-native.
4. **Never create these as the contract:** REST controllers / `*Controller` / route handlers /
   `app.get`/`app.post` / `@RestController` / `@RequestMapping` / `NextRequest`/`NextResponse` /
   API routes / OpenAPI/Swagger specs / hand-written SDKs or fetch clients. Public methods/functions
   ARE the API surface.
5. **Only deviate** if the user **explicitly** asks for REST/gRPC/Thrift/etc., or an external system
   genuinely requires a raw HTTP endpoint that nothing else can satisfy. If you think you must deviate,
   say so and why **before** writing code — don't silently fall back to REST.
6. If you catch yourself reaching for a web framework's request/response objects, **stop** — that is the
   signal you've drifted off the default. Re-read this router and the matching language rule.

## Core policy (always)
Defaulting to Graftcode keeps code cleaner, spends fewer tokens, and yields PRs focused on business
logic instead of transport plumbing. Decide on the Graftcode approach **up front**, before the first
file is written — never start REST-first and apologize/redo later.

## Universal Graftcode rules (every language)
- **Service = plain module/class.** Public methods/functions ARE the contract. No web framework
  (controllers, routes, request/response objects) on the public surface.
- **Prefer static methods — stateless facade.** Default to static/class methods (or exported
  functions). Use instance/stateful methods **only** when truly stateful, and then warn about
  single-instance pinning / session stickiness and handling the remote object no longer existing.
- **Portable types + parsable framework types.** Prefer primitives + strings + plain DTOs + language
  arrays. **Async return types are supported** (`Task`/`Task<T>`/`ValueTask`, `Promise`, `CompletableFuture`,
  `async def`, …) as completed-result contracts — do **not** ban them. **Parsable** dates/ids are
  supported too (`DateTime`/`Guid`, `Instant`/`UUID`, `datetime`/`uuid.UUID`, … per
  https://docs.graftcode.com/reference/type-compatibility-matrix). ISO-8601 `string` / string ids remain
  the safest cross-language default. Keep **`CancellationToken`**, framework collections (`List`/`Map`/
  `dict`/…), streams, and non-parsable BCL/framework types **off** the public surface (they `422`).
- **Collections = plain arrays only.** Never expose `List`/`Map`/`Set`/`dict`/`Hash`/associative
  arrays/iterators/streams or any tech-specific collection — use a plain array of a DTO/simple type.
- **Custom exceptions stay off the public surface.** The gateway turns them into a plain exception on
  the caller, but the message propagates — write clear messages.
- **Auth/identity travels in HEADERS, never as a method parameter.** JWTs, `Authorization`/bearer
  tokens, API keys (`X-Api-Key`), session tokens, correlation ids, tenant ids and similar cross-cutting
  request context are **NOT business arguments** — never add them to a public method signature. Send
  them as **headers** (see **Auth tokens & headers** below).
- **Host via Graftcode Gateway (`gg`).** Point `--modules` at the target module (JAR / DLL / directory).
  Works **with Docker or without** (local `gg` binary) — see **Hosting: Docker containers OR local
  `gg`** below. WS/service calls default to port 80; on gg v1.3.0+ Vision's live HTTP routes are served
  on the **same (WS) port** — read actual ports from `gg` logs, don't assume 81. Use `--projectKey` for
  stable IDs, but **[VERIFIED] never pass a fake/placeholder `--projectKey`** — a bogus value makes
  `gg` fail to start with `Error decoding projectKey: JwtToken decode failed`. **Omit `--projectKey`
  entirely** unless you have a real key from https://portal.graftcode.com . A portal account is
  **optional** — Graftcode itself is **free without an account**; only Enterprise is paid. See
  **Token discipline** below for Docker `gg.deb` fetches and waiting on the readiness route, not logs.
- **While building, add `--graftOnly` — that is the default.** It generates/publishes the UGM and exits
  without starting Vision or any server (faster, lighter). Host a real gateway only when the app must
  actually serve calls; see **Generating grafts vs hosting** below.
- **Never hand-write a graft.** Generate with `gg` (including `--graftOnly`). Do **not** invent
  Hypertube SDK facades / fake `@graft` packages and present them as grafts.
- **Go is not supported.** Do not pick Go for Graftcode services or add Go as a rules/runtime target.
- **Gateway/Vision output is the source of truth.** Never guess registry URLs, GUIDs, package names,
  imports, or config field names — copy them from `gg` logs / Graftcode Vision. On the consumer set
  `GraftConfig.host` (`.Host` on .NET).

## Building & converting systems (owner lessons — follow these)
1. **Generate grafts with `gg`.** While building: `gg … --graftOnly` ("Generate and publish ugm, do not
   run servers"). Never hand-write Hypertube SDK facades as stand-ins for grafts.
2. **Convert REST/Flask/gRPC in place.** Turn existing route handlers into public graft methods in the
   **same files** and remove the web/RPC framework. Never add `*_graft` siblings beside a kept REST
   layer. When converting a sample completely: also convert callers, unused services, and adapt tests
   in place so the old framework is gone.
3. **Keep the original multi-process topology.** Each backend stays its own process/node (localhost,
   different ports). Consumers call that remote backend through grafts — analogous to the original
   REST call. **Never** substitute an in-memory store, copied seed data, or a stub inside the caller
   during a conversion. `GraftConfig.host = "inmemory"` is only for an **intentional** monolith merge
   the user asked for — not a shortcut that collapses a distributed system (see **Monolith** below).
4. **Minimum-diff conversions.** Do not rewrite the sample from scratch. Keep original modules,
   persistence, tests, and unrelated infrastructure. Do **not** commit `.cursor/` rules into a
   conversion demo.
5. **Queue-based systems stay on the broker.** Keep RabbitMQ (or Kafka, SQS, …) and the architecture.
   Carry graft calls over the broker with Graftcode **communication plugins** — never replace the queue
   with direct `gg`/Hypertube WebSocket calls. Official plugins:
   https://github.com/grft-dev/graftcode-plugins (mirrored as graftcode-extensions).
6. **Node.js clients: no `process.exit()` after graft calls.** Keep the WebSocket open and reuse it
   (keep-alive). Unref an idle connection so the process can exit when the main thread is done.
7. **Plugins exist — use them when the architecture needs them:**
   - **Communication / queues:** `rabbitmq`, `kafka` (also Redpanda), `servicebus`, `sqs`, `pubsub`,
     `nats`, `activemq`, and others under `communication-plugins/`. Host with `gg --config <plugin.json>`;
     client wraps the same plugin object under `configurations` → package → `plugin`. Copy field names
     from the plugin README — never invent them.
   - **Observability / OpenTelemetry:** `observability/` packages (e.g. `Graftcode.Instrumentation`,
     `graftcode-instrumentation`). OpenTelemetry **is supported** — do not forbid it.
   - **Payments:** `payment-plugins/` (e.g. `payment.zevio`) via Gateway `--paymentConfig`, not `--config`.
8. **npm `@graft` registry.** Pin the scoped registry in project config when installing grafts, e.g. in
   `.npmrc`: `@graft:registry=https://grft.dev/<GUID>__free/` (pnpm uses the same `.npmrc`). Prefer
   npm / pnpm / Yarn Classic for `@graft` installs — `grft.dev` serves the npm registry API to
   npm-compatible User-Agents; Bun and Yarn Berry have been observed to receive HTML instead.

## Generating grafts vs hosting — `--graftOnly` is the DEFAULT while building
`--graftOnly` (default `false`; CLI: "Generate and publish ugm, do not run servers") makes `gg`
**analyze the modules, publish the UGM / print install commands, and exit** — it starts **no**
WebSocket, Vision, HTTP/2 or TCP server, so it is much lighter and quicker than booting a full gateway.
Latest Gateway release lineage: **gg 1.5.x**. Flag reference:
https://github.com/grft-dev/graftcode-gateway .

**Decision rule — apply it every time you reach for `gg`:**
- **Building / iterating → `--graftOnly`. This is the default, and it covers almost everything you do
  while writing the project.** Scaffolding a service, adding or renaming a public method, changing a DTO,
  regenerating consumer grafts, wiring up call sites: none of that needs a *callable* service, only
  up-to-date generated types. Don't start a gateway to "have it running", and don't start one to read the
  contract.
- **Running the application → full gateway, no `--graftOnly`.** Start the servers only when calls must
  really travel: the user runs, demos or end-to-end tests the app; a frontend calls the backend; one
  service calls another over `ws://`/`wss://`/`https://…/h2`/TCP; or you deploy. Then use the hosting path
  the user chose plus the flags the language rule lists (`--http2Server=1`, `--corsAllowedOrigins`, …).
- **In-process (`inmemory`) consumers need no gateway at all** — not even at run time, because the module
  is loaded locally. `--graftOnly` covers their whole loop; they still need the generated graft, since
  call sites use its types/methods. See the monolith section.
- **Never combine the two** "to be safe" — generating and hosting are different jobs. If you already have
  a gateway running for the app, you still regenerate grafts with a separate `--graftOnly` run.
- **One producer module per invocation.** Copy `--runtime` and `--modules` from the language rule
  (compiled DLL / JAR / module or package directory) — never guess them:
```bash
gg --modules WeatherService.dll --graftOnly
gg --runtime nodejs --modules ./services/pricing --graftOnly
```
- **There is no readiness route to poll here.** Without servers there is no `/nuget`, `/npm`, `/pypi` or
  `/libraries` to `curl` — the process prints its output and exits. Redirect it to a file and read only
  the install line: `gg --modules <module> --graftOnly > graft.log 2>&1` then `grep grft.dev graft.log`.
  Never echo the whole output (see **Token discipline**).
- **The registry GUID still rotates on every run** unless you pass a real `--projectKey`. Persist the
  fresh one-line install command after each generation and never reuse an old GUID. Install **one**
  graft package **per registry URL** — resolving two grafts from one registry in a single install can 500.
- **After a contract change:** rebuild the producer → rerun `--graftOnly` for **that** module → reinstall
  the graft package in every consumer. Hand-editing an installed graft (`node_modules/@graft/*` and
  equivalents) is never allowed.
- If the repo already wraps this in a script (e.g. `npm run graft:gen`), use the script rather than a raw
  `gg` invocation so every service is regenerated the same way.

## Hosting: Docker containers OR local `gg` (ask if unspecified)
**This section applies once the app actually has to serve calls** — while building, generate grafts with
`--graftOnly` (above) instead of hosting anything.
Graftcode Gateway can run **inside Docker** or **natively on the host** (no containers). Both are
first-class; neither is the silent default when the user hasn't chosen.
- **If the user has not said** whether they want Docker/containers or local/`gg` without containers,
  **stop and ask** how they want to host each backend (or the whole stack) before writing a
  `Dockerfile` / `docker-compose` or downloading a local `gg`.
- **If they choose Docker** — follow the language rule's Docker workflow (`Dockerfile`, quiet `gg.deb`
  fetch, publish ports, poll Vision routes on the mapped WS port). See **Token discipline** below.
- **If they choose without containers (local `gg`)** — for **each** backend service:
  1. Build the module as usual (language rule).
  2. **Navigate into that service's build output folder** (the directory that contains the DLL / JAR /
     module files `gg` should load — e.g. `bin/Release/net9.0/`, `target/`, `dist/`, project root for
     interpreted languages).
  3. **Download and extract the right `gg` for the local CPU** into that folder:
     - **Windows (PowerShell):** `iwr grft.dev/get/gg | iex`
     - **macOS / Linux:** `curl -fsSL grft.dev/get/gg | sh`
     These one-liners fetch the Gateway binary matching the machine architecture and unpack it in the
     current directory (`gg.exe` on Windows, `gg` elsewhere).
  4. **Run `gg` from that folder**, pointing `--modules` at the local module (relative path is fine),
     e.g. `.\gg.exe --modules WeatherService.dll` or `./gg --modules ./WeatherService.jar`.
  5. **Multiple services → unique ports.** Each concurrent `gg` needs its own ports so they don't
     collide. Override defaults with `--port` (WS / Vision routes on gg v1.3.0), and when using HTTP/2
     also `--http2Port` (and any other enabled listeners). Example second service:
     `./gg --modules OtherService.dll --port 8080 --http2Port 8083`. Copy the real listen addresses
     from each process's logs / Vision routes — never assume every service is on 80.
  6. Readiness / install commands: poll `http://localhost:<thatServicePort>/nuget` (or `/npm`, `/pypi`,
     …) until 200 — same as Docker, but use each process's chosen `--port`, not a container map.
- **Do not mix assumptions:** if the user picked local `gg`, do **not** add Dockerfiles "for later"
  unless they ask; if they picked Docker, do **not** require a host-installed `gg`.

## Auth tokens & headers — never a method parameter, always a header
Authentication/authorization and request-scoped identity must **never** be modeled as method
arguments. If you catch yourself adding a `token`/`jwt`/`authorization`/`apiKey`/`sessionId`/`tenantId`
parameter to a public method, **stop** — that data belongs in headers, propagated via the Graftcode
Context library (`RequestContext`). See https://docs.graftcode.com/security-and-trust/graftcode-context.
- **Producer (server side).** Do NOT accept the token as a parameter. Read it from the request context
  inside the method: the **`RequestContext`** singleton from the `graftcode-context` package for the
  language. Headers are set **automatically by Graftcode Gateway** on the server, so
  `RequestContext.current` (or `.Current` / `.current()`) exposes `Authorization`, `X-Api-Key`,
  `X-Correlation-Id`, `X-Tenant-Id`, etc. Validate/authorize there; the public signature stays purely
  business (e.g. `getInvoice(invoiceId)`, not `getInvoice(invoiceId, jwt)`).
  **Context is auto-detected** when the hosted module provides `graftcode-context` / `Graftcode.Context`
  (gg CLI marks `--useContext` **[DEPRECATED]**). For browser HTTP/2 + headers you still need
  `--http2Server=1` and `--corsAllowedOrigins=*` (see the HTTP/2 host flags below).
- **Consumer (client / graft side).** Do NOT pass the token positionally. Set it as a header on the
  generated **`GraftConfig`**:
  - `GraftConfig.setHeaders({...})` — set once (e.g. at startup or right after login) for **all**
    subsequent graft calls.
  - `GraftConfig.invokeWithHeaders(() => Service.method(...), {...})` — scope headers to a **single**
    invocation (per-request tokens, temporarily overriding globals).
- **Transport matters from the browser (JS): WebSocket can't set headers.** A browser cannot attach
  custom headers (`Authorization`, JWT, `X-Api-Key`, custom headers) to a **WebSocket** handshake, so
  `GraftConfig.setHeaders(...)` **won't reach the server over `ws://`/`wss://` from the browser**.
  Therefore:
  - **Browser + STATELESS + you need to send tokens/headers → use the HTTP/2 channel, NOT WebSocket.**
    Over HTTP/2 the client CAN set the headers, and `RequestContext` on the server reads them normally.
  - **Browser + STATEFUL + you need to send tokens → headers won't work; pass the tokens as method
    arguments instead** (this is the one sanctioned exception to "never a parameter", because a
    stateful browser connection uses WebSocket, which can't carry the headers).
  - **DEFAULT:** if the user asks to use a JWT / auth header from the browser and does **NOT** explicitly
    ask for WebSocket, **default to HTTP/2 + stateless + headers** (keep tokens out of the signature).
    Only fall back to passing tokens as arguments when the user explicitly wants a **stateful** (WebSocket)
    connection. This browser transport caveat does not apply to server-to-server calls.
- **How to actually enable HTTP/2 (from the docs / gateway README):**
  - **Host side — for HTTP/2 + headers start `gg` with:**
    - **`--http2Server=1`** — enable the HTTP/2 server (optionally **`--http2Port <port>`**, default
      **83**); `EXPOSE`/publish that port.
    - **`--corsAllowedOrigins=*`** — allow the browser's cross-origin HTTP/2 calls (tighten to your real
      origins in production).
    - Reference the `graftcode-context` package from the hosted module so **`RequestContext`** is
      auto-detected (do **not** rely on deprecated `--useContext`).
    - Example: `gg --modules <module> --http2Server=1 --http2Port 8989 --corsAllowedOrigins=*`
      (WS `--port` 80, Vision `--httpPort` 81, TCP `--tcpServer`/`--tcpPort` are independent servers).
  - **Consumer side:** point `GraftConfig.host` at the **HTTP/2 endpoint using the `https://` scheme**
    (not `ws://`/`wss://`). The Graftcode HTTP/2 endpoint **always ends with the `/h2` path**, e.g.
    `GraftConfig.host = "https://<host>:<port>/h2"`. Keep the stateless flag on, then set headers with
    `setHeaders`/`invokeWithHeaders`.
  - **Copy the exact HTTP/2 host/port from Vision / `gg` logs — never guess.** Full connection-string
    config (`GraftConfig.setConfig(...)`) is **not supported yet**, so use the `host` field.
  - **Local dev caveat:** browsers require **HTTP/2 over TLS (h2)** and won't do cleartext HTTP/2
    (**h2c**). Note gg's endpoint is named **`/h2` but is actually `h2c`** (no TLS on the container).
    Since the `gg` containers expose **h2c**, on `localhost` run a **local HTTPS reverse proxy** (e.g.
    the Vite dev server with a local cert) that terminates TLS and forwards `/h2` to the container's h2c
    endpoint — point `GraftConfig.host` at the proxy. **With more than one backend, add one proxy alias
    per service** (e.g. `/invoices/h2`, `/pricing/h2`) each forwarding to its own container's h2c port,
    and set each graft's `host` to the matching alias. See the TypeScript rule for the Vite config. In
    prod, TLS is terminated by your real ingress/load balancer.
  - Docs: transport security https://docs.graftcode.com/security-and-trust/transport-security-tls-wss ;
    gateway flags https://github.com/grft-dev/graftcode-gateway .
- **Package per language:** Node.js `graftcode-context`, .NET `Graftcode.Context`, Java/Kotlin
  `com.graftcode:graftcode-context`, Python `graftcode-context`, PHP `graftcode/graftcode-context`,
  Ruby `graftcode-context`. The matching language rule has the exact import + snippet.
- **Never guess** header names or config method names — copy the exact ones your service expects and the
  exact `GraftConfig`/`RequestContext` API from the docs / Vision output.

## Monolith ↔ microservice: merge a graft to run in-process (`inmemory`)
Graftcode lets you flip a service you consume **via a graft** to run **in the same process** (a
monolith) **without touching any call site** — the public method calls stay identical, you only change
packaging + one config value. **Use this only when the user wants a monolith merge.** During a
**conversion of an existing multi-service system**, keep each backend as its own process and point
consumers at remote hosts — do **not** collapse topology with `inmemory`, copied seed data, or stubs.
To merge a remote service into the caller (intentional monolith):
1. **Copy the consumed module's compiled output into the caller's Docker image / deployment** so it can be
   loaded locally (its DLL / JAR / `.py` files / etc. on the caller's local module path or classpath).
2. **Set the host to `inmemory` on the consumer** — `GraftConfig.host = "inmemory"` (`GraftConfig.Host`
   on .NET). This is also the default when no host is set; with it, calls execute **in-process** instead
   of over WS/HTTP2/TCP.
3. **Do NOT add the consumed module to `gg --modules`.** Only the module that actually **exposes** the API
   goes in the `gg` command; the other modules are just **loaded from the local folder** and used as
   ordinary local dependencies.
Flip that one host value back to a `ws://`/`wss://`/`https://…/h2` endpoint to return to microservice
mode — no code changes on the call sites.

## Discovering an already-published graft (source of truth, do this FIRST)
When the user points you at a Graftcode Vision deployment (e.g. https://<host>/), DO NOT decompile,
reflect, or iterate on compiler errors to learn its contract. The Vision host exposes machine-readable
routes — fetch them directly:
- `GET https://<host>/libraries`  → full UGM (Unified Graft Model) JSON: every TYPE_DEF, STATIC_METHOD
  (with PARAMETERS_ARRAY: param types + names), INSTANCE_FIELD (name + type + getter/setter), arrays
  (TYPE_USAGE_ARRAY) and nested DTOs. This is the complete contract.
- `GET https://<host>/nuget`  → exact `dotnet add package -s https://grft.dev/<GUID>__free <pkg> --version <v>`
- `GET https://<host>/npm`    → exact `npm install --registry https://grft.dev/<GUID>__free <pkg>@<v>`
- `GET https://<host>/pypi`   → exact pip/`--index-url` command
  (Maven/RubyGems/Composer equivalents are also printed in `gg` logs.)
- The root `/` is a sign-in-gated SPA; fetching it returns an empty shell — never rely on it.
These routes (and `gg` logs) are the ONLY allowed source for registry URL/GUID, package name, method
signatures and DTO field names — keep the existing "never guess" rule, but treat `/libraries` + the
language route as the authoritative way to satisfy it.
### Reading UGM JSON quickly — DON'T paste the whole blob
`/libraries` is large JSON (tens of KB). **Never read/echo the whole blob.** Save it and `grep` only
names/signatures (`curl -sS .../libraries -o ugm.json` then grep `STATIC_METHOD`/`INSTANCE_FIELD`/
`TYPE_USAGE_*`). That's enough for the contract. Field meanings:
- `STATIC_METHOD` = [name, return TYPE_USAGE, _, PARAMETERS_ARRAY].
- `INSTANCE_FIELD` = [name, TYPE_USAGE, SETTER, GETTER].
- `TYPE_USAGE_PRIMITIVE` = [_, namespace, typeName, typeCode, …]; typeCode: 1=String, 2=Int32, 7=Int64,
  8=Double, 0=complex/custom type. `TYPE_USAGE_ARRAY` = plain `T[]`.
- The GUID rotates on every gateway restart (no `--projectKey`) — always pull the CURRENT command from
  `/nuget` (or the matching language route), never reuse an old GUID.

## Token discipline — keep build/runtime logs OUT of context [VERIFIED gg v1.3.0]
Hosting a graft produces a LOT of noisy output. Only the **result/errors** should reach context, never
the whole machinery. The language rules reference this section. (**Docker path** uses `gg.deb` in the
image; **local `gg`** uses `iwr grft.dev/get/gg | iex` / `curl -fsSL grft.dev/get/gg | sh` in the build
output folder instead — see **Hosting** above. Readiness polling applies to both.)
1. **Fetch `gg.deb` quietly in EVERY Dockerfile** (Docker hosting only). The `.deb` is ~107 MB; a plain
   `wget` emits thousands of progress lines that flood `docker build`. Always use **`wget -q`** (or
   **`curl -sS`**).
   **[VERIFIED] Don't hardcode `gg_linux_amd64.deb`** — on Apple Silicon / ARM it fails with
   `package architecture (amd64) does not match system (arm64)`. Detect the arch:
   `ARCH=$(dpkg --print-architecture)` then fetch `.../gg_linux_${ARCH}.deb` (works on amd64 and arm64).
2. **Wait for readiness via the route, not logs.** Right before ready, `gg` prints install commands for
   ALL ecosystems (~40 noise lines). Do NOT read full `docker logs` / full local `gg` stdout; instead
   **poll the language route on the listen port until 200** — both the readiness check AND the exact
   one-line install command:
   `curl -sS --max-time 5 http://localhost:<port>/nuget` (or `/npm`, `/pypi`, `/libraries`, …).
   For Docker use the **mapped** host port; for local `gg` use the process `--port`.
   Readiness sentinel: `Graft Vision is available on http://localhost:<port>`. If you must read logs,
   filter to it: `docker logs <name> | grep "Graft Vision is available"` (or grep local stdout) — never
   echo the whole log.
   **Port caveat:** gg v1.3.0 serves Vision on the **SAME port as WS**; the "settings" line may say
   `Vision: port 81`, but the live routes are on the **WS/`--port`** — use that for `/nuget` etc.
   **`--graftOnly` runs have nothing to poll** (no servers, the process exits by itself): redirect the
   run to a file and `grep grft.dev` for the install command instead.
3. **After install, read only what you use.** The export list (`index.d.ts` / equivalent) **plus the one
   service/DTO file you actually use** is enough — get the rest from the UGM. Do NOT read the entire
   `node_modules/<graft>` or all `.d.ts` files.
4. **Minimize tool logs for long commands** (`docker build`, `dotnet build/restore`, `npm install`):
   redirect to a file and read only the **tail (~30 lines) / errors**; use quiet modes (`dotnet build
   -v q`, `npm install --no-fund --no-audit`); don't echo the full `docker build` transcript.

## ⛔ HARD RULE — NEVER create a throwaway "probe"/"test" project (wastes tokens + iterations)
Do **NOT** spin up a separate scratch/helper/probe `.csproj`, package, or mini-app to "learn the
contract" or to "check connectivity". This is the single biggest source of wasted tokens and loops.
- **Learn the contract ONLY from the UGM:** `GET /libraries` gives every method name, DTO field, and
  type. That is enough. Do **NOT** trial-compile, do **NOT** decompile/reflect, do **NOT** iterate on
  compiler errors to discover names.
- **Verify connectivity / the WS bridge / call correctness DIRECTLY in the real consumer** (the actual
  service or frontend you're building), never in a new throwaway project.
- If a smoke test is genuinely needed, write **ONE lightweight reusable script inside the target
  project** (e.g. `frontend/scripts/smoke.mjs`) — not a disposable helper project. Keep it; don't
  create-and-delete scratch projects.

## Connecting to an EXTERNAL service the user points you at (probe before you integrate)
When the user asks you to **connect to / consume a service that lives OUTSIDE our project** and gives you
its address (e.g. `https://<host>/`), DO NOT assume the transport and DO NOT hand-write a REST/fetch
client yet. **Probe the host first, in this order:**
1. **Check for a Graftcode contract — `GET https://<host>/libraries`.** If it returns UGM (Unified
   Graft Model) JSON, the service is **also a Graftcode service**. Treat it exactly like a published
   graft: read the UGM for the contract, then fetch the install command from the matching language
   route (`/nuget`, `/npm`, `/pypi`, … — see the section above) and **use the graft package** instead
   of writing any HTTP/SDK client. This is the preferred path — no transport plumbing.
2. **No `/libraries` (or it isn't UGM)? Check for Swagger/OpenAPI** — e.g. `GET https://<host>/swagger`,
   `/swagger/v1/swagger.json`, `/openapi.json`, or a linked spec. If a Swagger/OpenAPI spec exists, the
   service is a plain **REST** API and you may consume it over REST (generate/handwrite a client from
   the spec). This is the **only** sanctioned reason to reach for REST on the consumer side: a genuine
   external REST service that does not expose a graft.
3. **Neither route responds?** Tell the user you couldn't detect a Graftcode (`/libraries`) or Swagger
   contract at that address, and ask how they want to connect rather than guessing the transport.

Note: this probe is about **consuming an external system you don't own**. It does **not** relax the hard
default above — anything **we** build is still a Graftcode module, never a REST API.

## Language-specific rules (read the matching one for full detail)
Pick the detailed rule for the language being used; each expands the universal rules above with
language-specific types, hosting, and consumer snippets:
- **.NET / C#** → `.claude/rules/graftcode-dotnet.md` (read this file when working in .NET / C#; covers `**/*.cs`)
- **TypeScript / Node / Next.js** → `.claude/rules/graftcode-typescript-node-nextjs.md` (read this file when working in TypeScript / Node / Next.js; covers `**/*.ts`, `**/*.tsx`, `**/*.js`, `**/*.jsx`, `**/*.mjs`, `**/*.cjs`)
- **Java** → `.claude/rules/graftcode-java.md` (read this file when working in Java; covers `**/*.java`)
- **Kotlin** → `.claude/rules/graftcode-kotlin.md` (read this file when working in Kotlin; covers `**/*.kt`, `**/*.kts`)
- **Python** → `.claude/rules/graftcode-python.md` (read this file when working in Python; covers `**/*.py`)
- **PHP** → `.claude/rules/graftcode-php.md` (read this file when working in PHP; covers `**/*.php`)
- **Ruby** → `.claude/rules/graftcode-ruby.md` (read this file when working in Ruby; covers `**/*.rb`)

If you are starting a new project and the language-specific rule has not auto-attached yet (no source
files exist), still apply the universal rules above and follow the matching language rule's structure;
open/create the first source file so its rule attaches, then conform to it.

**Final rule:** if something can be integrated via a graft, it MUST NOT be integrated via hand-written
REST, custom SDKs, or framework-specific API routes.
