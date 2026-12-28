---
title: "Assistant API over an AI Gateway with MCP Tools"
sidebar_label: "Assistant API over an AI Gateway with MCP Tools"
description: "REST API answered by a model through an AI gateway: the model calls the tools of an MCP server, the question is validated, and the answer says which tools were used."
keywords: ["apache camel", "camel yaml dsl", "integration template", "ai", "assistant", "mcp", "agent", "rest", "api"]
---

Assistant API over an AI gateway with MCP tools.

Template `assistant-api-with-mcp-tools` of the [RMIA Template Reference](/projects/template-catalog), category **AI and agents**. To start a repository from it, see [Create from a template](/projects/tasks/create-from-a-template).

## How it works

An API that answers a question in plain words, written by a model that reads
your systems through tools. The caller sends a question and gets a text. The
integration holds everything in between: the instructions given to the model,
the model chosen, the tools it may call and the limits it works within.

The model is called over the chat completions API and the tools over the Model
Context Protocol. Both addresses are properties, so the same project runs
against an AI gateway of Agent Router, a model service called directly, or a
simulator on a laptop.

### The API

| call | body | answer |
|---|---|---|
| `POST /api/assistant/answers` | `{"question": "Who is customer 1?"}` | `200` `{"answer": "…", "toolsCalled": ["get_customer"]}` |

`toolsCalled` lists the tools the model used for this answer, in order, and is
empty when it answered on its own. A caller can show it, or refuse an answer
made without a tool.

### Routes

| route | from | role |
|---|---|---|
| `answer-question` | `direct:answer-question` | validates the question, asks the model, builds the answer, turns failures into statuses |
| `ask-model` | `direct:ask-model` | drops the headers of the caller, calls the model with the instructions and the tools |

The model call is one endpoint, `openai:chat-completion`. Its `mcpServer.*`
parameters name an MCP server: the component lists the tools of that server,
offers them to the model, runs the ones the model asks for and sends it their
results, until the model writes its answer. The route sees none of these
rounds, only the final text.

To give the assistant other tools, change `tools.url`. To give it the tools of
a second server, add `mcpServer.<name>.transportType` and
`mcpServer.<name>.url` under another name.

### Files



### Files

Under `src/main/resources`, one file per route, error handling configuration and REST contract, all loaded by `camel.main.routes-include-pattern = classpath:routes/*.camel.yaml`.

| file | what it holds |
|---|---|
| `routes/assistant-api.camel.yaml` | REST contract: POST /api/assistant/answers |
| `routes/route-answer-question.camel.yaml` | route `answer-question`: Validates the question, asks the model, and answers with the text and the tools the model called. |
| `routes/route-ask-model.camel.yaml` | route `ask-model`: Sends the question to the model with the instructions of the assistant. |
| `schema/question.schema.json` | JSON Schema the input is validated against |
| `application.properties` | configuration, every value overridable per environment |

### What the caller gets when something goes wrong

| what happens | where it is handled | the caller gets |
|---|---|---|
| no `question`, an empty one, one over 2000 characters, another field | `json-validator`, before the model | `400` `{"error":"question.invalid","detail":"…"}` |
| the model service answers an error or is unreachable | `doCatch` in `answer-question` | `502` `{"error":"assistant.unavailable",…}` |
| the model does not answer within `model.timeout` | same | `502` |
| a tool fails, or the MCP server stops answering | same | `502` |
| the model asks for more rounds of tools than `tools.max-rounds` | same | `502` |
| a tool answers that it found nothing | the model | `200`, an answer that says so |

The cause of a `502` is never sent to the caller. It is in the log, in the
event `question.unanswered`. Every answered question logs
`question.answered` with the tools called and the tokens spent.

### Configuration

| property | default | what it is |
|---|---|---|
| `model.url` | `http://ai-gateway.example/v1` | address the model is called at, ending with `/v1` |
| `model.key` | `${MODEL_KEY:none}` | key sent to the model service |
| `model.name` | `my-model` | model asked |
| `model.timeout` | `60000` | ms before a call to the model is abandoned |
| `model.max-tokens` | `800` | longest answer, in tokens |
| `tools.url` | `http://ai-gateway.example/mcp` | MCP server whose tools the model may call |
| `tools.max-rounds` | `5` | rounds of tool calls allowed for one question |
| `assistant.instructions` | a customer assistant | what the assistant is told before every question |
| `quarkus.http.port` | `8080` | port |

### Things worth knowing

- **The instructions are part of the integration.** `assistant.instructions`
  is sent before every question. It is versioned and deployed with the
  project, and a caller cannot replace it.
- **Nothing of the caller reaches the model call.** `removeHeaders "*"` runs
  first, because the component reads headers such as `CamelOpenAIModel` and
  `CamelOpenAISystemMessage`: left in place, a header of the HTTP call would
  choose the model or rewrite the instructions.
- **One question, no memory.** Each call is answered on its own. The component
  can keep a conversation, but it keeps it in the exchange, which ends with
  the call.
- **The tools are listed at the first question.** If the MCP server is
  unreachable at that moment, the model is asked without tools and answers
  from what it knows; the log says so. Once listed, a tool server that stops
  makes the questions fail with `502`, and the first question after it comes
  back can fail too.
- **The cost of a question is bounded twice**: `model.max-tokens` for each
  answer of the model, `tools.max-rounds` for the number of times it may go
  back to the tools.
- **The model decides whether to call a tool.** Say in the instructions when
  it must, and read `toolsCalled` when an answer without a tool is not
  acceptable.

### Deploying on RMIA Platform

Create an AI gateway in Agent Router, with a model and the tool server the
assistant uses. Create the integration from this template, set `model.url`,
`model.name` and `tools.url` from the gateway for each environment, and store
the key of the gateway in Secret Manager as `MODEL_KEY`. The gateway then
decides which model answers and which tools this caller may use, and counts
what the assistant spends.

## How to use

Every RMIA template is used the same way. A repository is created from it, adapted, then deployed as an integration whose settings — properties, secrets, storage, replicas — are given per environment. Only the values differ, listed below.

### Create the project

1. In **Integration Fabric**, go to **Integrations**, create a repository and choose **Create routes from template**.
2. In **Template Selection**, search for *Assistant API over an AI Gateway with MCP Tools*, or filter on the **RMIA** source, and select it. **What's included** lists what it brings.
3. In **Repo Configuration**, name the repository after what it will do in your company — `customer-assistant-api`, not `assistant-api-with-mcp-tools` — then create. The Web IDE opens on it.
4. Adapt the routes to your systems if needed. The files and their roles are listed on the [Home](#how-it-works) page. Commit.

The repository is a copy, so later changes to the template do not reach it.

### Before the first deployment

- **Secrets** — a stored configuration in Secret Manager holding `MODEL_KEY`, available in the environment.
- **Model and tools** — an AI gateway in **Agent Router** with a model and the tool server the assistant uses; its address gives `model.url` and `tools.url`.
- **Network** — the systems the integration calls reachable from the environment, through a private link for a system inside the company network.

### Deploy it

1. In **Runtime Manager**, go to **Integrations**, choose **Create Integration**, set **Source mode** to **Git** and choose the repository, then a branch in development or a release in test and production.
2. Keep **Expose HTTP Endpoint** on, then create.
3. Choose **Bind to environment**.
4. Under **Add Capability**, **Configuration**, add a property file holding the values of the table below for this environment.
5. Under **Add Capability**, **Environment**, add one line per secret, read from the stored configuration — `MODEL_KEY=secret:<configuration>/<key>`.
6. In **Overview**, open the **Scaling** tab and set the replicas — two or more.
7. Choose **Apply changes**. The environment builds the image from the repository and starts the integration.
8. To call it from outside the environment, publish it on a gateway in **API Manager**.

A property changed later is applied when the integration restarts; with **Hot Reload** on, a change of the property file restarts it.

### Properties

The values in `application.properties` are defaults for running the project locally. In an environment, each is overridden by the property file of the integration, so write there only what differs.

| property | default | definition | explanation | how to change it |
|---|---|---|---|---|
| `model.url` | `http://ai-gateway.example/v1` | Address the model is called at, ending with `/v1`. | The address of an AI gateway of Agent Router, or of any service that speaks the chat completions API. | Property file of the integration, one per environment |
| `model.key` | `${MODEL_KEY:none}` | Key sent to the model service. | Read from `MODEL_KEY`. A gateway opened without a key accepts any value. | name => `Stored configuration in Secret Manager, given to the integration as the environment variable \`$\{name\}\`` |
| `model.name` | `my-model` | Name of the model asked. | On an AI gateway, the name the model was given there. | Property file of the integration, one per environment |
| `model.timeout` | `60000` | Milliseconds before a call to the model is abandoned. | One question can take several calls, one per round of tools. | Property file of the integration; the default suits most cases |
| `model.max-tokens` | `800` | Longest answer the model may write, in tokens. | An answer cut at this length is returned as it is. | Property file of the integration; the default suits most cases |
| `tools.url` | `http://ai-gateway.example/mcp` | Address of the MCP server whose tools the model may call. | On an AI gateway, the path of the gateway that serves the tool server. Read at the first question: if the server is unreachable then, the model answers without tools. | Property file of the integration, one per environment |
| `tools.max-rounds` | `5` | Rounds of tool calls the model may make for one question. | Past them the question fails; a low number bounds the cost of a model that loops. | Property file of the integration; the default suits most cases |
| `assistant.instructions` | `You answer questions about the customers of the company. Read the customer system with the tools before you answer, and say so when it holds no answer. Answer in three sentences at most.` | What the assistant is told before every question. | Its role, what the tools are for, and the form of the answer. | Property file of the integration, one per environment |

#### Properties of the project

Kept as they are; listed so that their role is known.

| property | value | definition | explanation |
|---|---|---|---|
| `camel.main.routes-include-pattern` | `classpath:routes/*.camel.yaml` | Files Camel loads as routes. | Every `routes/*.camel.yaml` file is loaded; a route written elsewhere is ignored. |
| `camel.rest.component` | `platform-http` | HTTP server the REST DSL runs on. | `platform-http` is the server of the runtime, the one the platform exposes. |
| `quarkus.http.port` | `8080` | Port the integration listens on. | The platform routes the traffic of the integration to this port. |
| `quarkus.otel.metrics.enabled` | `true` | Exports the metrics through OpenTelemetry. | RMIA Observe reads the route and JVM metrics from there. |

### Changing more than a value

- **A system, a path, a mapping** — change the route or the mapping file in the repository, commit, and apply a new build, because a property changes a value and leaves the flow as it is.
- **A property of your own** — add it to `application.properties` with a default, read it as `{{name}}` in a route, and set it per environment like the others.
- **A Camel component option** — any `camel.component.<component>.<option>` written in the property file configures that component, without changing the routes.
- **The error handling** — in the `configuration-*.camel.yaml` files, which set the exceptions retried, their number and delay, and where a message goes after them.

## Enterprise use cases

The template puts a model behind an API of your own: the applications that call it know one address and one contract, and the model, its instructions and its tools change without them.

### Customer questions in a support console (insurance)

Advisers type a question about a policy holder in their console and read an answer drawn from the policy system. The console is a web application that can call a REST API and nothing else.

| Role | System | Hosting | Protocol |
|---|---|---|---|
| Caller | Support console | Company cloud | HTTPS, JSON, through the API gateway |
| Model | A hosted model, behind the AI gateway | Cloud | Chat completions over HTTPS |
| Tools | Policy lookup tools | RMIA Platform | MCP over HTTPS |

- **Adapt** — `assistant.instructions` for the tone and the limits of an answer, `tools.url` for the policy tools, `model.max-tokens` for the length an adviser reads at a glance.
- **Why this template** — the console never holds a model key, and the answer says which tools were read, which the console shows as the source.

### Order follow-up in a partner portal (logistics)

Partners ask where a shipment stands, in their own words. The portal sends the question with the partner's reference and displays the text.

| Role | System | Hosting | Protocol |
|---|---|---|---|
| Caller | Partner portal | Cloud | HTTPS, JSON, API key per partner |
| Model | A small model hosted in the company network | Data centre | Chat completions over HTTP |
| Tools | Shipment tracking tools | RMIA Platform | MCP over HTTPS |

- **Adapt** — the schema, to take the partner reference next to the question and add it to the instructions; `tools.max-rounds` at two, since one lookup answers most questions.
- **Watch out** — the model decides whether it reads the tracking system. Refuse in the portal an answer whose `toolsCalled` is empty, so that no shipment status is ever invented.

### Changing the model without touching the callers (banking)

Three internal applications use the same assistant. The bank moves from one model to another twice a year, for cost or for hosting rules.

| Role | System | Hosting | Protocol |
|---|---|---|---|
| Caller | Internal applications | Company network | HTTPS, JSON |
| Model | The model of the semester, behind the AI gateway | Cloud region chosen by the bank | Chat completions over HTTPS |
| Tools | Account and product tools | RMIA Platform | MCP over HTTPS |

- **Adapt** — nothing in the callers: `model.name` in the environment, or the model behind that name on the AI gateway.
- **Why this template** — one contract for the applications, and one place to compare two models on the same questions before the move.
