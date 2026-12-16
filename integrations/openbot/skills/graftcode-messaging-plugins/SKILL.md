---
name: graftcode-messaging-plugins
description: "Carry Graftcode calls over message brokers and channel plugins (RabbitMQ, Azure Service Bus, Kafka, SQS, Pub/Sub, NATS, MQTT, and others): install plugin binaries, gg --config JSON, client wrapper configuration, and per-channel caveats. Use for queue-based or broker-based Graftcode instead of built-in WS/HTTP/2/TCP."
---

# Messaging and channel plugins

Read [Shared product policies](../graftcode-shared/AGENT_SKILL_RULES.md) and [MCP/brokers overview](../graftcode-shared/references/mcp-brokers-auth.md) first.

Official plugin repo: https://github.com/grft-dev/graftcode-plugins

Plugins are **not** payment (`--paymentConfig`) or observability add-ons — they replace the default transport.

## Choose a plugin

| Plugin | Channel | Notes |
| --- | --- | --- |
| `rabbitmq` | AMQP 0-9-1 | Request/reply; queue must exist |
| `servicebus` | Azure Service Bus | Connection string is a secret |
| `kafka` | Kafka / Redpanda | Distinct `groupId` for callers vs gateway |
| `sqs`, `pubsub`, `nats`, `mosquitto`, … | Cloud / broker | See plugin README |

Prefer the broker the deployment already runs. ZeroMQ/wire/aeron can connect without a central broker.

## Gateway setup

1. Fetch plugin binary (`RabbitmqPlugin` / `libRabbitmqPlugin.so`, etc.) — `grft get plugin rabbitmq` or `grft get plugin servicebus` where available.
2. Place `gg`, hosted module, and plugin library in **one folder**.
3. Write JSON config; `"name"` matches library file without extension.
4. Start: `gg --config <file> --modules <module>`.

Example shapes (fill real secrets via env, not committed files):

```json
{ "name": "RabbitmqPlugin", "host": "localhost", "port": 5672, "queue": "myqueue", "user": "guest", "password": "guest", "vhost": "/", "rpcTimeoutMs": 30000 }
```

## Caller configuration

Wrap the same plugin object under `configurations` with the graft package name — no `host`/`runtime` on the client plugin block. Copy exact JSON shape from Vision or plugin README after hosting.

## Gaps

Field lists for each plugin: `communication-plugins/<name>/Readme.md` in the plugins repo. Verify end-to-end on your broker and gateway build.

## Related skills

`graftcode-expose-service`, `graftcode-install-use-graft`, `graftcode-switch-execution-mode`.