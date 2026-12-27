---
title: AI Provider Reference
sidebar_position: 7
---

A **provider** says where models are served and which key opens them. It belongs to an
[environment](/infra/environments), and any [model](/agent-router/models) of that environment can
use it, whatever its gateway. The console lists the providers under **Agent Router › Providers**.

{/* screenshot: ai-providers */}

## Types of provider

| Type | Request format | Address | Key sent as |
|---|---|---|---|
| **OpenAI** | OpenAI | `api.openai.com` | Bearer token |
| **Anthropic** | Anthropic | `api.anthropic.com` | Header `x-api-key` |
| **Azure OpenAI** | Azure OpenAI, called in the OpenAI format | The host name of your resource | Header `api-key` |
| **Another provider compatible with OpenAI** | OpenAI | A public host name | Bearer token |
| **A model hosted in this environment** | OpenAI | A service of the environment and its port | Bearer token, if the service asks for one |

Amazon Bedrock and Google Vertex AI are not available. They sign in with temporary credentials,
which a provider does not hold.

## Fields

| Field | What it does | Default |
|---|---|---|
| **Host name** | For Azure OpenAI and a compatible provider, the public host name, without `https://` | — |
| **Port** | Port of that host name | 443 |
| **Service** | For a model hosted in this environment, the service that serves it, with its port | — |
| **Provider key** | An [AI Provider Key](/config-sources/templates#ai-provider-key) configuration made available to the environment | None |
| **Azure API version** | The version given by Azure for your resource, such as `2025-01-01-preview` | — |
| **Path prefix** | For a compatible or hosted provider that does not answer under `/v1`, such as `/v1beta/openai` for Gemini | `/v1` |

A public provider is reached over TLS, and its certificate is checked against the public
authorities. A host name that belongs to a private network is refused.

## Names

The name of a provider appears in the models that use it, in the metrics and in the access log. A
provider and a [tool server](/agent-router/tool-servers) of the same environment cannot have the
same name, since the second one stays blocked. The console checks the name when the provider is
created.

## Models that use a provider

The list of the providers says how many models use each one. The page of a provider names them, with
their gateway, the name of the model there and the place of the provider in the order.

## Key replacement

Enter the new key in the configuration, in **Secret Manager**. The provider keeps pointing at the
same configuration, so neither the provider nor the models change. Revoke the old key at the
provider once requests succeed with the new one.

## Deletion

A provider is recycled from every environment before it can be deleted. Nothing prevents the deletion of a provider in use. The confirmation names the models that use it.
Once it is deleted, a request that reaches that provider gets a `500`, and the console shows
**Provider not found** on these models. Give them another provider first.

## See also

- [Add a Fallback Provider to a Model](/agent-router/add-a-fallback-provider)
- [Model and Fallback Reference](/agent-router/models)
- [Templates of configurations](/config-sources/templates#ai-provider-key)
