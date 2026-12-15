# MCP, brokers, and advanced auth (on demand)

Load when the user mentions queues, RabbitMQ/Kafka, MCP servers, or payment plugins—not for default HTTP/WS graft calls.

| Topic | Docs / repo |
|-------|-------------|
| MCP exposure | https://docs.graftcode.com/quick-start/expose-mcp/ |
| Communication plugins | https://github.com/grft-dev/graftcode-plugins |
| Auth headers (RequestContext) | https://docs.graftcode.com/security-and-trust/graftcode-context |
| Browser transport | https://docs.graftcode.com/security-and-trust/transport-security-tls-wss |

Host communication plugins with `gg --config <plugin.json>`; copy JSON field names from plugin READMEs.

Queue architectures: keep the broker—do not replace with direct WebSocket graft calls (see `conversion-and-topology.md`).