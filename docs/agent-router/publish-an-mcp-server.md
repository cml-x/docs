---
title: Publish an MCP Server on an AI Gateway
sidebar_position: 5
---

Put an MCP server behind an [AI gateway](/agent-router/gateways), choose the tools agents may use,
and let each agent call only those its token opens.

## Use cases

- Give agents the read tools of a business server and keep its write tools closed.
- Let agents use a server that asks for a key, without giving them the key.
- Offer several MCP servers at one address, with one sign-in.

## Prerequisites

- An [AI gateway](/agent-router/gateways) that is deployed, preferably
  [with a token](/agent-router/require-a-token).
- An MCP server that speaks the streamable HTTP transport, either a service of the same environment or a server
  with a public host name reached over TLS.
- The names of its tools, as the server lists them.
- If the server asks for a key, an [AI Provider Key](/config-sources/templates#ai-provider-key)
  configuration made available to the environment.

## Procedure

{/* screenshot: ai-tool-server-create */}

1. Open **Agent Router › AI Gateways**, then the gateway, then its **Tools** tab, and click
   **New tool server**.
2. Give its name, such as `erp`. The name is part of the address and of the name of each tool.
3. In **MCP server**, choose **On the internet** and type its host name, or **A service of this
   environment** and choose the service and its port.
4. In **Allowed tools**, type the names of the tools agents may use, such as `invoice_read`. Left
   empty, every tool of the server is open, those added to it later included.
5. Choose the **Server key** if the server asks for one.
6. Create it, then click **Apply changes**.

**Address agents call**, on the page of the tool server, gives the address to hand out, such as
`https://ai.example.com/mcp/erp`. Agents see the tool as `erp__invoice_read`.

## Open tools by scope

A tool server follows the token of its gateway. To decide tool by tool, it needs a token setting of
its own:

1. Open the **Access** tab of the tool server. Under **Who may use these tools?**, choose **Its own
   token, from a client application** or **Its own token, from another identity provider**. The rights
   below need an identity provider that writes scopes in its tokens.
2. Give the **Public address** of these tools, path included, such as
   `https://ai.example.com/mcp/erp`. An agent reads there which issuer to ask for a token.
3. Under **Rights per tool**, click **Add a right** for each group of tools, with the scopes they need:

| Tools | Scopes |
|---|---|
| `invoice_read` | `invoice.read` |
| `invoice_delete` | `invoice.write` |

4. Click **Save changes**, then click **Apply changes**.

## Verification

Connect an MCP client to the address, with a token if one is asked. The list of tools holds the
allowed ones only and, with rights, those the scopes of the token open. A call to any other tool is
refused.

## Behavior and limits

- A token setting on the tool server replaces the one of the gateway on that path. The tokens of the
  gateway are then refused there, unless both settings accept them.
- As soon as one right exists, a tool named in none of them is refused.
- A tool server and a provider of the same environment cannot have the same name. The second one
  stays blocked.
- The name of a gateway followed by `-base`, such as `ai-gateway-4f7k2q-base`, is kept for the platform.
  A tool server cannot take it.
- A tool server just created can answer `500` for a few seconds. Try again before you look for a cause.

## See also

- [Tool Server Reference](/agent-router/tool-servers)
- [AI Gateway Tokens and Rights](/agent-router/access)
- [RMIA MCP Server](/infra/rmia-mcp-server), to let an agent work on the platform itself
