---
title: Put a First AI Gateway into Service
sidebar_position: 2
---

Create an [AI gateway](/agent-router/gateways) with a provider and a model, then send it a first
request in the OpenAI format.

## Use cases

- Give several applications of an environment the same models without handing each of them the key.
- Change the model or the provider behind an application without deploying it again.
- Keep a model hosted in the environment and a public one behind one address.

## Prerequisites

- An [environment](/infra/environments) whose cluster has Agent Router installed and a telemetry
  collector running. Without the collector, the gateway is refused.
- The [Secret Service](/infra/secret-service) active in that environment.
- The key of a provider, such as OpenAI. It can be typed during the procedure. A model served in the
  environment without a key needs none.
- To protect the gateway from the start, a
  [client application](/access/tasks/register-a-client-application) of the business unit.

## Procedure

1. Choose the environment at the top of the page, open **Agent Router › AI Gateways** and click
   **New AI gateway**.
2. **Gateway.** Give an **Alias**, the name shown in the console, and the **Exposure Mode**. The name of the
   gateway, such as `ai-gateway-4f7k2q`, is generated and cannot be changed. The metrics, the logs and the CLI use it.
   A public gateway also asks for the **Cloud Provider** of the cluster.

{/* screenshot: ai-gateway-create-access */}

3. **Access.** Choose who may call the gateway. For a public gateway, choose **Callers with a token
   from a client application** or **Callers with a token from another identity provider**.
4. **Provider.** Choose **Use a provider of this environment** or **Create a provider**, with its
   **Provider key**.
   **New secret** creates the configuration that holds the key, and **Make available** opens an existing one
   to the environment.
5. **First model.** In **Name used by your applications**, type the name they will send, such as
   `assistant`. Fill **Model at the provider** when the provider knows the model under another name,
   such as `gpt-4o-mini`. In the lists of the console, the model takes the first name, with a number
   when it is already in use.
6. **Review.** Check the summary, then click **Create and deploy**.

**Provider** and **First model** can be skipped. A provider is then added from **Providers**, and a
model from the **Models** tab of the gateway.

Each object is created, then deployed, in that order. If one of them fails, **Try again** resumes from
there without creating the others twice.

## Verification

{/* screenshot: ai-gateway-try-it */}

The **Overview** of the gateway shows its address, which takes a few minutes to appear, and **Try it**
gives a request to copy. A model that was just created can answer an error for a moment. For a gateway that
asks for a token, [obtain one](/auth/client-lists#token-request-client-credentials-grant) first, then
send the request:

```bash
curl https://ai.example.com/v1/chat/completions \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"model": "assistant", "messages": [{"role": "user", "content": "Say hello"}]}'
```

For a provider of type Anthropic, the request goes to `/anthropic/v1/messages` in the Anthropic
format:

```bash
curl https://ai.example.com/anthropic/v1/messages \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"model": "writer", "max_tokens": 100, "messages": [{"role": "user", "content": "Say hello"}]}'
```

`GET /v1/models` lists the names of the models of the gateway.

## Connect an application

A library made for OpenAI needs two settings, its base URL and its key. Give it the address of the
gateway followed by `/v1`, and the token in place of the key:

```python
from openai import OpenAI

client = OpenAI(base_url="https://ai.example.com/v1", api_key=token)
answer = client.chat.completions.create(
    model="assistant",
    messages=[{"role": "user", "content": "Say hello"}],
)
```

A token expires, so the application asks for a new one before the end of its validity.

## Behavior and limits

- A gateway starts with one access point, HTTP on port 80. Add an HTTPS access point with a domain
  and a certificate in its **Access Points** tab before sending tokens to it from outside the platform.
- Models and tool servers are added and removed without a restart of the gateway. A gateway last applied
  before December 29, 2026 can be an [exception](/agent-router/gateways#what-restarts-a-gateway).
- A gateway without a model answers with an error.
- An answer, streaming included, is given 60 seconds. A longer time is set on the
  [model](/agent-router/models#time-limits).

## See also

- [Require a Token on an AI Gateway](/agent-router/require-a-token)
- [Add a Fallback Provider to a Model](/agent-router/add-a-fallback-provider)
- [AI Gateway Reference](/agent-router/gateways)
