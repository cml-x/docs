---
title: MCP Tool Server Reference
sidebar_position: 9
---

A **tool server** is an MCP server published by an [AI gateway](/agent-router/gateways) at a path of
its own. It is found in the **Tools** tab of that gateway.

Procedure: [Publish an MCP Server on an AI Gateway](/agent-router/publish-an-mcp-server).

{/* screenshot: ai-gateway-tools */}

## Fields

| Field | What it does | Default |
|---|---|---|
| **AI gateway** | The gateway that publishes the tools | — |
| **MCP server** | Where the server runs, on the internet or as a service of this environment | On the internet |
| **Host name**, **Port** | For a server on the internet, its public host name, reached over TLS | Port 443 |
| **Service** | For a server in this environment, its service and its port | — |
| **Path on the server** | Where the server itself answers | `/mcp` |
| **Path on the gateway** | Where agents connect | `/mcp/<name>` |
| **Allowed tools** | The tools agents may use, by the names the server gives them | Every tool |
| **Server key** | An [AI Provider Key](/config-sources/templates#ai-provider-key) configuration, presented to the server | None |
| **Key header** | The header that carries the key | `Authorization`, as a bearer token |

Two tool servers of one gateway need two different paths.

## Names of the tools

Agents see each tool under the name of its server followed by two underscores. The tool
`invoice_read` of the tool server `erp` is `erp__invoice_read`. **Allowed tools** and the rights take
the short name, `invoice_read`.

The console does not read the list of tools from the server. A misspelled name in **Allowed tools**
raises no error, and the tool is simply missing from the list agents receive.

## Token of the tool server

By default, **Inherit from gateway**, a tool server follows the token of its gateway. It can ask for its own, with rights tool
by tool. See [Tool servers](/agent-router/access#tool-servers) in the access reference.

## States

| State | What it means | What to do |
|---|---|---|
| **Healthy** | The gateway publishes the tools | — |
| **In progress** | A deployment is under way | Wait for it to settle |
| **Unhealthy**, **Failed** | The gateway does not take the tool server, for example because of rights without a token | Read the cause, shown when you point at the state, and correct it |
| **Not deployed** | It exists in the console and not in this environment | Click **Apply changes** |

## See also

- [AI Gateway Tokens and Rights](/agent-router/access)
- [How an AI Gateway Serves Models and MCP Tools](/agent-router/getting-start)
