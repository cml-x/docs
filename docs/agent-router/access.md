---
title: AI Gateway Tokens and Rights
sidebar_position: 10
---

Who may call an [AI gateway](/agent-router/gateways), which models and tools a token opens, and what
the gateway answers to the others.

Procedure: [Require a Token on an AI Gateway](/agent-router/require-a-token).

## Token asked by the gateway

| Choice | Who is accepted | Fields |
|---|---|---|
| **Anyone who reaches it** | Everyone, without a check | — |
| **Callers with a token from a client application** | The users who sign in with a [client application](/access/tasks/register-a-client-application) of the business unit | The client application |
| **Callers with a token from another identity provider** | The holders of a JWT of that provider | **Issuer**, exactly as in the tokens, and **Address of its keys** |

:::danger[Without a token, every answer is billed for anyone]
The console keeps a warning on the card and on the page of such a gateway. An internal gateway without a
token is open to everything that runs inside the platform.
:::

**Accepted audiences** limits the tokens to those issued for this gateway. Left empty, the audience
is not checked. With a client application, its client ID is always among the accepted audiences.

:::note[What the token of a client application carries]
It names every client application of its business unit as an audience, so the tokens of the others are
accepted too. It holds no scope: a right per model or per tool refuses it. To separate callers by
scope, choose another identity provider.
:::

A gateway or a tool server already set on an [auth gateway](/auth/auth-gateway) keeps that setting.

The token is sent in the header `Authorization: Bearer <token>`. It covers the models, the list of
models and the tools, except where a tool server asks for its own.

## Models opened by scope

A right names models and scopes. A token uses a model when it holds **all** the scopes of a right
that names it. The scopes are read in the claim `scope` or `scp`.

| Rights | What a valid token opens |
|---|---|
| None | Every model |
| At least one | The models of the rights whose scopes it holds, and no other |

`/v1/models` names every model of the gateway to any valid token, whatever the rights. The rights
on models do not cover the tools.

Rights without a token are refused at deployment. The console shows them only once a token is asked.

## Tool servers

| Setting of the [tool server](/agent-router/tool-servers) | What an agent presents |
|---|---|
| **Same as the gateway** | What the gateway asks for |
| **Its own token**, from a client application or from another identity provider | A token of that issuer, in place of the one of the gateway, on this path only |

With a token of its own, a tool server takes these fields:

| Field | What it does |
|---|---|
| **Client application**, or **Issuer** and **Address of its keys** | Who issues the tokens accepted on this path |
| **Accepted audiences** | As on the gateway |
| **Public address** | The address agents connect to, path included, such as `https://ai.example.com/mcp/erp`. An agent reads there which issuer to ask for a token |
| **Rights per tool** | The tools each scope opens |

Without rights, a valid token opens every allowed tool. With at least one, an agent sees and calls
only the tools its scopes open.

## Answers to a refused request

| Answer | Cause |
|---|---|
| `401` | No token, an expired token, another issuer, or an audience that is not accepted |
| `403` | A valid token without the scopes of the model |

## Permissions in the console

Who may create or change these objects is another matter, decided by the
[roles](/access/rbac-principles) of the business unit. The category **Agent Router** holds four
resources, which are AI gateways, providers, models and tool servers. Each takes the actions **View**,
**Edit**, **Deploy** and **Delete**, on the whole business unit or on some of its environments.

## See also

- [Lists of Clients](/auth/client-lists), for the scopes and the audiences of each application
- [Authentication and Authorization](/security/authentication-vs-authorization)
