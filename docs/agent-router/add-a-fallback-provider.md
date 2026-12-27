---
title: Add a Fallback Provider to a Model
sidebar_position: 4
---

Give a [model](/agent-router/models) a second provider, which answers when the first one fails.

## Use cases

- Keep an application answering during an outage of its usual provider.
- Absorb the refusals of a provider whose rate limit is reached (`429`).
- Use a model hosted in the environment first, and a public provider when it is stopped.

## Prerequisites

- A model that answers with its first provider.
- A second [provider](/agent-router/providers) in the same environment, which takes the same request
  format as the first. OpenAI, Azure OpenAI, OpenAI-compatible providers and services of the
  environment share the OpenAI format. Anthropic has its own.
- The name of an equivalent model at that second provider.

## Procedure

{/* screenshot: ai-model-providers */}

1. Open **Agent Router › AI Gateways**, then the gateway, then its **Models** tab and the model.
2. Edit the model. Under **Providers**, click **Add a provider**.
3. Choose the second provider, and type its name for the model in **Name at the provider**, such as
   `llama-3.1-8b`.
4. Set the order with **Move up** and **Move down**. The first of the list receives every request as long as it
   answers.
5. Save, then click **Apply changes**.

## Verification

Make the first provider fail on a test model rather than on the one in use:

1. Create a provider that is **compatible with OpenAI**, whose host name has no server behind it.
2. Create a model with that provider first and the real one second, and apply both.
3. Wait a moment, then call the model. The answer comes from the second provider. Just after a provider
   or a model is added, calls can receive a `500` for a while, so try again before you look for a cause.

The access log of the gateway names the provider that answered in `gen_ai_backend`, and the
[requests by provider](/agent-router/metrics#token-and-request-metrics) show the switch over time.

## Behavior and limits

- The providers are tried in the order of the list. The next one answers when the host name of the
  first does not resolve, when its port is closed, or when it returns `429`, `500` or `503`.
- On `400`, `401`, `403` and `404`, there is no fallback. The application receives the code and the
  message of the first provider. A wrong key at the first provider is therefore not covered by the
  second.
- When every provider fails, the application receives a `503`, or the code of the last provider.
- The time limit of the model covers the whole request, whichever provider answers.
- The two models do not write the same answers. Check the prompts of the application with both.

## See also

- [Model and Fallback Reference](/agent-router/models)
- [AI Provider Reference](/agent-router/providers)
