---
name: graftcode-plan-integration
description: Collect integration context and produce a numbered plan before coding (expose service, install graft, cross-language, or REST migration). Use when the user connects systems, converts architecture, or asks "how do I integrate X with Y".
---

Read `../graftcode-shared/AGENT_SKILL_RULES.md` first.

## When to use

- User wants A to call B across languages or processes
- Migration from REST/gRPC to Graftcode
- Unclear whether to expose, graft-install, or both

## Input checklist (ask only what is missing)

1. **Producer** — language, repo layout, already hosted on `gg` or not
2. **Consumer** — language, framework, browser or server
3. **Transport** — remote vs intentional `inmemory` monolith
4. **Auth** — headers vs stateful WS exception (browser)
5. **Existing contract** — URL to Vision, graft package name, or public registry

## Plan template (output before edits)

1. Classify: **expose** | **consume graft** | **both** | **documentation only**
2. Name the skill(s) to load next
3. Build/host steps (`--graftOnly` while iterating)
4. Install command source (Vision `/npm` or `/nuget` — copy verbatim)
5. Consumer config (`GraftConfig.host`, headers)
6. Validation (minimal: build, one call, readiness route if hosting)
7. Risks (breaking facade, fake `--projectKey`, Bun registry)

## References

- `../graftcode-shared/references/conversion-and-topology.md` — migrations
- `../graftcode-shared/references/trust-and-sources.md`
- Skill `graftcode-expose-service` / `graftcode-install-use-graft` / `graftcode-cross-language-integration`