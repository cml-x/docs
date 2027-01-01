---
title: Require a Token on an AI Gateway
sidebar_position: 3
---

Refuse the requests that carry no valid token, then decide which models each caller may use.

## Use cases

- Put a gateway on the internet without letting strangers spend the budget of the provider.
- Give an application access to a small model and keep a more expensive one for another.
- Withdraw the access of one application without changing the key of the provider.

## Prerequisites

- An [AI gateway](/agent-router/gateways) that is deployed.
- A [client application](/access/tasks/register-a-client-application) of the
  business unit, or an identity provider that issues JWT
  tokens and publishes its keys.
- An HTTPS access point on the gateway if it is called from outside the platform, since a token sent
  over HTTP can be read on the way.

## Ask for a token

{/* screenshot: ai-gateway-access */}

1. Open **Agent Router › AI Gateways**, then the gateway, then the **Access** tab of its overview.
2. Under **Who may call this gateway?**, choose **Callers with a token from a client application** and the application. For your own provider,
   choose **Callers with a token from another identity provider** and give its **Issuer** and the
   **Address of its keys**.
3. In **Accepted audiences**, type the audience that names this gateway, such as `ai`. Left empty with
   your own provider, a token it issued for any other service is accepted. With a client application, its
   client ID is added for you.
4. Click **Save changes**, then click **Apply changes**.

The client applications of a business unit share their audiences: the gateway also accepts the tokens of
the others.

## Open models by scope

The tokens of a client application hold no scope, so a right refuses them. Keep to your own identity
provider for what follows.

Without rights, a valid token opens every model of the gateway. To separate the callers, click
**Add a right** under **Rights per model**, in the same tab. Each right names models and the scopes a token must hold to use them.

| Models | Scopes | Effect |
|---|---|---|
| `small` | `model.small` | A token with `model.small` uses `small` |
| `small`, `large` | `model.all` | A token with `model.all` uses both |

Then let each client ask for its scopes, in the settings of your identity provider.

:::warning[The first right closes every model no right opens]
As soon as one right exists, a model named in none of them is refused to everyone. When you add a
model to a gateway that has rights, add it to a right too.
:::

## Verification

Without a token, or with one that is expired or comes from another issuer, the gateway answers `401`:

```bash
curl -i https://ai.example.com/v1/models
```

With a token that holds `model.small`, `small` answers and `large` is refused with `403`:

```bash
TOKEN=$(curl -s -u "<client-id>:<secret>" https://idp.example.com/oauth/token \
  -d grant_type=client_credentials -d scope="model.small" | jq -r .access_token)

curl -i https://ai.example.com/v1/chat/completions \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"model": "large", "messages": [{"role": "user", "content": "Say hello"}]}'
```

## Behavior and limits

- The token is asked on the whole gateway. It cannot be asked for one model only.
- `/v1/models` names every model of the gateway to any valid token, those it may not use included.
- The rights on models do not cover the tools. A tool server has
  [its own token and rights](/agent-router/access#tool-servers).
- A caller keeps its access until its token expires, even after it is removed from the identity provider.
- There is no limit in tokens consumed. Use the [metrics](/agent-router/metrics) to follow the
  consumption, and the limits of the provider's own account to cap it.

## See also

- [AI Gateway Tokens and Rights](/agent-router/access)
- [Register a Client Application](/access/tasks/register-a-client-application)
- [Publish an MCP Server on an AI Gateway](/agent-router/publish-an-mcp-server)
