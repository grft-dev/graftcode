---
name: graftcode-expose-mcp
description: "Expose Graftcode public methods as MCP tools for AI agents: /mcp URL, gg --mcpBaseClass, CORS for browser MCP clients, Cursor and Claude Desktop wiring, Project Key for stable URLs, and Receiver-side authorization. Use when the user wants an AI agent to call their module over MCP."
---

# Expose methods over MCP

Read [Shared product policies](../graftcode-shared/AGENT_SKILL_RULES.md) first. Receiver shape: skill **graftcode-expose-service**.

## What Gateway does

Public **static** methods on the hosted module become MCP tools — no hand-written MCP server. Keep types graft-safe (primitives, strings, plain DTOs, arrays).

MCP endpoint path: **`/mcp`**. On **gg v1.3.0**, Vision HTTP routes (including MCP helpers such as `/mcpport`) are served on the **WebSocket `--port`**, not a separate Vision-only port — copy the URL from gateway logs or Vision.

## Steps

1. Implement Receiver (static facade) per [supported runtimes](../graftcode-shared/references/supported-runtimes.md).
2. Host: `gg --modules <module>`; optionally `--types` / `--methods` to limit tools.
3. If clients send bare method names without class: `gg <module> --mcpBaseClass <FQCN>`.
4. Confirm tool list in Vision — every listed method is callable by agents.
5. Connect client, e.g. Cursor MCP config with `"url":"http://localhost:<port>/mcp"` (use mapped port in Docker).
6. Claude Desktop (stdio): bridge with `mcp-remote` to the HTTP `/mcp` URL.
7. Production: real **Project Key** from https://portal.graftcode.com for stable registry/MCP identity.

## Browser / edge MCP

Use `cors.config` and `gg --corsConfig ./cors.config` with explicit origins and MCP protocol headers (`MCP-Protocol-Version`, `Mcp-Session-Id`). See https://docs.graftcode.com for CORS examples.

## Security

Project Key ≠ call authorization. Validate credentials in Receiver methods — skill **graftcode-auth-and-headers**.

## Gaps

Test MCP on your gateway version. Instance/async methods as tools: confirm via UGM/Vision on your module.

## Related skills

`graftcode-auth-and-headers`, `graftcode-expose-service`, `graftcode-troubleshoot`.