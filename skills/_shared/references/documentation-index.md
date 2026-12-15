# Graftcode documentation index (agent lookup)

Base: **https://docs.graftcode.com**

Use this table to pick pages—do not guess CLI or API details.

| Goal | URL |
|------|-----|
| Concept — what / why | https://docs.graftcode.com/introduction/what-is-graftcode |
| Hands-on courses | https://docs.graftcode.com/quick-start (and child pages per runtime) |
| Expose backend (by runtime) | https://docs.graftcode.com/quick-start/expose-backend/ |
| Connect frontend | https://docs.graftcode.com/quick-start/connect-frontend-to-backend/ |
| Microservices | https://docs.graftcode.com/quick-start/connect-microservices/ |
| MCP | https://docs.graftcode.com/quick-start/expose-mcp/ |
| Monolith ↔ microservices | https://docs.graftcode.com/quick-start/switch-between-monolith-and-microservices/ |
| Callable surface rules | https://docs.graftcode.com/core-concepts/callable-surface |
| Type compatibility matrix | https://docs.graftcode.com/reference/type-compatibility-matrix |
| Known limitations | https://docs.graftcode.com/reference/known-limitations |
| Supported runtimes & package managers | https://docs.graftcode.com/reference/supported-runtimes-and-package-managers |
| Graftcode Vision | https://docs.graftcode.com/core-concepts/graftcode-vision |
| Configuration | https://docs.graftcode.com/core-concepts/configuration |
| Auth & context (headers) | https://docs.graftcode.com/security-and-trust/graftcode-context |
| Transport / TLS / browser | https://docs.graftcode.com/security-and-trust/transport-security-tls-wss |
| Troubleshooting index | https://docs.graftcode.com/troubleshooting |
| Gateway CLI flags (authoritative) | https://github.com/grft-dev/graftcode-gateway |

GitHub tutorials (secondary to docs.graftcode.com when they conflict):

- https://github.com/grft-dev/graftcode-quick-start-guide

## Question → page (fast routing)

| User question | Start here |
|---------------|------------|
| What is a Graft / Receiver? | what-is-graftcode + callable surface |
| How do I host my code? | quick-start/expose-backend (pick runtime) |
| Install command / package name | Running Vision `/npm` or `/nuget` — not docs |
| Browser calls backend | connect-frontend-to-backend + transport-security |
| Two services | connect-microservices |
| Monolith vs microservices | switch-between-monolith-and-microservices |
| Headers / JWT | graftcode-context |
| MCP | quick-start/expose-mcp |
| Type won't map | type-compatibility-matrix + known-limitations |
| CLI flags | github.com/grft-dev/graftcode-gateway README |

## Search strategy

1. Identify role: **Receiver** (expose) vs **Caller** (install graft).
2. Identify runtimes on both sides.
3. Open **known limitations** + **type compatibility** before designing public methods.
4. For commands: prefer **Vision routes** on a running gateway, then gateway README.
5. If a page is unreachable, say so and use this repo's rules/skills only—do not invent flags.