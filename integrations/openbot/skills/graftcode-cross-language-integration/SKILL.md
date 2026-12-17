---
name: graftcode-cross-language-integration
description: Design and implement cross-language Graftcode integrations—Receiver and Caller runtimes, directional support, type choices, and verification per pair. Use when calling Java from Node, Python from .NET, polyglot microservices, or mixing modules across technologies.
metadata:
  version: "1.0"
---

# Cross-language integration

Read [Shared product policies](../graftcode-shared/AGENT_SKILL_RULES.md) first.

## Core rule

Support is **Receiver → Caller directional**. Generating a package for one direction does not prove the reverse. Design and test **each direction** you ship.

References:

- https://docs.graftcode.com/reference/type-compatibility-matrix
- https://docs.graftcode.com/reference/known-limitations
- [supported-runtimes](../graftcode-shared/references/supported-runtimes.md)

## Design checklist

1. List public methods on the Receiver—static facades preferred.
2. Replace framework collections with **language arrays** + plain DTOs on the public surface.
3. For maximum portability: ISO-8601 strings for dates; string ids.
4. Parsable framework types (`DateTime`, `uuid`, …) only when docs mark them Available for your pair.
5. Avoid maps, sets, `dict`/`tuple` on Python public API, callbacks, `CancellationToken` on surface.

## Workflow

1. Implement Receiver in language A (language rule).
2. `gg --graftOnly` → install graft in language B project.
3. Configure `GraftConfig.host` for target environment.
4. Call generated API; compare behavior with UGM.
5. Add integration test in **real** Caller—no probe projects.

## Execution modes

Switch transport without changing call sites when config allows: `inmemory`, `ws://`/`wss://`, `https://…/h2`, plugins for brokers. Business code stays method-oriented.

## JavaScript Caller caveats

- `number` precision for int64/decimal—see limitations.
- Browser: headers vs WS—see install-use skill + TS rule.

## When pair is unsupported

Stop and cite **known limitations**; propose contract flattening or different Caller runtime. Do not hand-write REST between your own services if graft path exists and user wants Graftcode.

## Documentation

If pair behavior is unclear → `graftcode-documentation-discovery` before coding.