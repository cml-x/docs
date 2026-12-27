---
title: Model and Fallback Reference
sidebar_position: 8
---

A **model** is a name applications put in the field `model` of their requests, with the
[providers](/agent-router/providers) that answer it. It belongs to one
[AI gateway](/agent-router/gateways) and is found in the **Models** tab of that gateway.

{/* screenshot: ai-gateway-models */}

## Fields

| Field | What it does | Default |
|---|---|---|
| **AI gateway** | The gateway that serves the model | — |
| **Name** | The name of the model in the console. It cannot be changed later | — |
| **Model name** | The name applications send, exact, capitals included | — |
| **Providers** | The providers that may answer. In order of preference, the first receives the requests and the next ones take over | — |
| **Name at the provider** | For each provider, the name of the model there | The model name |
| **Longest answer time** | The time a whole answer may take, streaming included, such as `300s` | `60s` |

The model name does not have to be the one of a provider. A name that says what the model is for,
such as `assistant` or `invoice-reader`, stays true when the provider changes.

All the providers of a model take the same request format. See
[Types of provider](/agent-router/providers#types-of-provider).

## Order of the providers

The first provider of the list receives the requests. When it fails, the next one answers.

| The first provider | What the application receives |
|---|---|
| Has a host name that does not resolve, or a closed port | The answer of the next provider |
| Returns `429`, `500` or `503` | The answer of the next provider |
| Returns `400`, `401`, `403` or `404` | That code, with the message of the first provider |

When every provider fails, the application receives a `503`, or the code of the last provider.

Procedure: [Add a Fallback Provider to a Model](/agent-router/add-a-fallback-provider).

## Time Limits

The longest answer time covers the request from its start to the last word of the answer. When it is
reached, the connection is closed, in the middle of a streamed answer if need be. Raise it for models
that reason at length or write long answers.

## States

| State | What it means | What to do |
|---|---|---|
| **Healthy** | The gateway has accepted the model | — |
| **In progress** | A deployment is under way | Wait for it to settle |
| **Unhealthy**, **Failed** | The gateway does not take the model, for example because the gateway it names does not exist | Read the cause, shown when you point at the state, and correct it |
| **Not deployed** | It exists in the console and not in this environment | Click **Apply changes** |
| **Provider not found** | A provider of the list no longer exists in the environment. A request that reaches it gets a `500` | Choose another provider, or create it again |

**Healthy** says that the gateway knows the model. It does not say that the provider accepts the key
or knows the model, which only a request shows.

## Who may use a model

Any caller the gateway accepts, unless the gateway has rights by scope. See
[Models opened by scope](/agent-router/access#models-opened-by-scope).

## See also

- [AI Gateway Reference](/agent-router/gateways)
- [AI Gateway Metrics and Access Log](/agent-router/metrics)
