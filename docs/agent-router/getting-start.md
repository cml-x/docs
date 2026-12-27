---
title: How an AI Gateway Serves Models and MCP Tools
sidebar_position: 1
---

**RMIA Agent Router** gives the applications and the agents of an
[environment](/infra/environments) one address for the AI models and the MCP servers they use.
An application sends its request to an AI gateway with the name of a model, and the gateway finds
the provider, presents the key of that provider and counts the tokens consumed. The product is
powered by the open source project [Agent Router](https://theagentrouter.ai), formerly Envoy AI
Gateway.

## Path of a Request

1. The application calls the gateway with a request in the OpenAI format, or in the Anthropic format
   for the models of Anthropic. The field `model` holds a name chosen by you, such as `assistant`.
2. If the gateway asks for a token, it checks the token before it reads the request any further.
3. The gateway looks up the model of that name and takes its first provider. It replaces the name by
   the one the provider knows, and adds the key of the provider.
4. If that provider is unreachable, overloaded or broken, the gateway sends the same request to the next provider of the model.
5. The answer goes back to the application, and the tokens read and written are counted.

An application therefore knows one address, one model name and, on a protected gateway, how to get a
token. Replacing `gpt-4o-mini` by another model, or a provider by another one that takes the same
format, is a change of the model in the console, with nothing to deploy on the side of the application.

## Object Model

| | What it is | Belongs to |
|---|---|---|
| [AI gateway](/agent-router/gateways) | The address, who may call it, and the instances that carry the traffic | An environment |
| [Provider](/agent-router/providers) | Where models are served, and the key to reach them | An environment, for all its gateways |
| [Model](/agent-router/models) | A name applications ask for, with the providers that answer it in order of preference | One gateway |
| [Tool server](/agent-router/tool-servers) | An MCP server behind a path of the gateway, with the tools agents may use | One gateway |

Each of them is deployed on its own, with its own revisions. A model names its gateway and its
providers, so they are created in this order: the gateway and the provider, then the model.

## Keys of the Providers

The key of a provider is an [AI Provider Key](/config-sources/templates#ai-provider-key)
configuration of Secret Manager, made available to the environment. The gateway adds it to the
request on its way to the provider. Applications never receive it, so a key is replaced in one place,
and an application that leaves loses its token without touching the key the others depend on.

## Agents and MCP Servers

An agent reaches an MCP server through the same gateway, at a path of its own such as `/mcp/erp`.
The gateway presents the key of the server, shows the agent the allowed tools only, and names each
tool after its server, so `invoice_read` of the server `erp` is called `erp__invoice_read`. Two servers can
then have a tool of the same name.

The [MCP server of the platform](/infra/rmia-mcp-server) is something else. It lets an agent work on
RMIA Platform itself, and needs no gateway.

## AI Gateway and API Gateway

| | [API gateway](/api-manager/gateway) | [AI gateway](/agent-router/gateways) |
|---|---|---|
| Chooses the destination by | Host name and path | Model named in the body of the request |
| Publishes | The APIs of the environment | Models of providers, and MCP servers |
| Authentication | Policies, on the gateway or on one API | A token asked on the gateway, and optionally another on a tool server |
| Counts | Requests | Requests and tokens consumed |

Both can run in the same environment, and neither depends on the other.

:::danger[An AI gateway without a token answers anyone who reaches it]
Every answer is billed by the provider to the owner of the key. Ask for a token before a gateway is
public. See [Require a Token on an AI Gateway](/agent-router/require-a-token).
:::

## See also

- [Put a First AI Gateway into Service](/agent-router/create-a-gateway)
- [Publish an MCP Server on an AI Gateway](/agent-router/publish-an-mcp-server)
- [AI Gateway Reference](/agent-router/gateways)
