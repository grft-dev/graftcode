# Building, converting, and topology (REST → Graftcode)

Load when migrating an existing system or converting samples — not needed for every new greenfield service.

1. **Generate grafts with `gg`.** While building: `gg … --graftOnly`. Never hand-write Hypertube SDK facades as stand-ins for grafts.
2. **Convert REST/Flask/gRPC in place.** Turn route handlers into public graft methods in the **same files**; remove the web/RPC framework. No `*_graft` siblings beside a kept REST layer. When converting fully: convert callers and tests in place.
3. **Keep multi-process topology.** Each backend stays its own process (different ports). Consumers use remote grafts — do not fake distribution with in-memory stores or stubs in the caller. `GraftConfig.host = "inmemory"` only for an **intentional** monolith merge the user requested.
4. **Minimum-diff conversions.** Do not rewrite from scratch. Do **not** commit `.cursor/` rules into a conversion demo.
5. **Queue architectures stay on the broker.** Use Graftcode **communication plugins** — do not replace the queue with direct WS calls. https://github.com/grft-dev/graftcode-plugins
6. **Node.js callers:** no `process.exit()` right after graft calls; keep WebSocket alive (unref when idle).
7. **Plugins:** communication (`gg --config`), observability (OpenTelemetry packages), payments (`--paymentConfig`). Copy field names from plugin READMEs.
8. **npm `@graft`:** pin `@graft:registry` in `.npmrc`; prefer npm/pnpm/Yarn Classic for `@graft` installs.

See skill `graftcode-plan-integration` for an ordered migration plan.