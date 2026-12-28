---
title: "MCP Tool Server over an HTTPS Backend"
sidebar_label: "MCP Tool Server over an HTTPS Backend"
description: "MCP server whose tools are Camel routes over an HTTPS backend: typed arguments, a smaller model for the agent, nothing of the call forwarded."
keywords: ["apache camel", "camel yaml dsl", "integration template", "mcp", "ai", "agent", "tools", "https", "jsonata"]
---

MCP tool server over an HTTPS backend.

Template `mcp-tools-over-https` of the [RMIA Template Reference](/projects/template-catalog), category **AI and agents**. To start a repository from it, see [Create from a template](/projects/tasks/create-from-a-template).

## How it works

Tools an AI agent can call, served by the integration, answered by a system you
do not own. A tool is a Camel route: its name, its description and its typed
arguments are what the agent reads to decide when to call it. The route checks
the arguments, calls the backend over HTTPS, and gives back a model made for the
agent, with only the fields worth its attention.

The server speaks the Model Context Protocol over streamable HTTP, at `/mcp`.

### Tools

| tool | arguments | what the agent gets |
|---|---|---|
| `get_customer` | `customerId` (integer, required) | name, e-mail address, phone, company and city of one customer |
| `list_customer_tasks` | `customerId` (integer, required), `includeDone` (boolean) | the open tasks of one customer, or all of them with `includeDone` |

### Routes

| route | from | role |
|---|---|---|
| `get-customer` | `ai-tool:get_customer` | declares the tool, picks the path, reshapes the customer |
| `list-customer-tasks` | `ai-tool:list_customer_tasks` | declares the tool, picks the path, keeps the open tasks or all of them |
| `ask-customer-system` | `direct:ask-customer-system` | checks the id, drops the headers of the call, calls the backend |

A tool is declared by the parameters of its `ai-tool:` endpoint: `description`,
then one `parameter.<name>` per argument with its JSON type (`string`,
`integer`, `number`, `boolean`), its `parameter.<name>.description` and
`parameter.<name>.required`. The arguments reach the route as headers of the
same name. What the route leaves in the body is what the agent reads.

To add a tool, copy a `tool-*.camel.yaml` file, give it another name after
`ai-tool:`, and keep `tags: customers`: the server publishes the routes whose
tag is listed in `quarkus.camel.mcp-server.tags`, and no other.

### Files

Under `src/main/resources`, one file per route, error handling configuration and REST contract, all loaded by `camel.main.routes-include-pattern = classpath:routes/*.camel.yaml`.

| file | what it holds |
|---|---|
| `routes/route-ask-customer-system.camel.yaml` | route `ask-customer-system`: Calls the customer system at the path the tool chose. |
| `routes/tool-get-customer.camel.yaml` | route `get-customer`: Tool get_customer, which reads one customer in the customer system and gives the agent a smaller model of it. |
| `routes/tool-list-customer-tasks.camel.yaml` | route `list-customer-tasks`: Tool list_customer_tasks, which reads the tasks of one customer and keeps the open ones, or all of them when the agent asks. |
| `mapping/customer.jsonata` | JSONata mapping |
| `mapping/open-tasks.jsonata` | JSONata mapping |
| `mapping/tasks.jsonata` | JSONata mapping |
| `application.properties` | configuration, every value overridable per environment |

### What the agent gets when something goes wrong

| what happens | where it is handled | the agent gets |
|---|---|---|
| a required argument is missing | the MCP server, before the route | an error: `Missing required argument 'customerId' for tool 'get_customer'` |
| the id is not a number (`abc`, `1;x`) | `filter` `!regex '^[0-9]{1,10}$'`, before any call | an answer: `customerId must be a positive number.` |
| the backend answers 404 | `choice` on `CamelHttpResponseCode` | an answer: `No customer has the id 999.` |
| the customer has no task | the mapping | an answer: `{"tasks":[]}` |
| the backend answers another status | `filter` → `throwException` | an error: `Tool execution failed` |
| the backend is unreachable or slower than `customers.api.timeout` | exception in the route | an error: `Tool execution failed` |
| the route takes more than 20 seconds | the MCP server | an error: `Tool execution timed out` |

An answer is a sentence the agent can act on, by asking the user for another id
for instance. An error tells it the tool did not work. Its cause is never sent
to the agent; it is in the log of the integration, with the status the backend
answered.

### Configuration

| property | default | what it is |
|---|---|---|
| `customers.api.url` | `https://jsonplaceholder.typicode.com` | base URL of the customer system |
| `customers.api.timeout` | `3000` | ms before a call is abandoned |
| `quarkus.camel.mcp-server.tags` | `customers` | tags of the `ai-tool:` routes published as tools; read when the project is built |
| `quarkus.mcp.server.http.root-path` | `/mcp` | path the MCP server answers at |
| `quarkus.http.port` | `8080` | port |

### What the mappings do

`mapping/customer.jsonata` keeps the fields the agent needs and flattens the
nested ones:

```json
{ "customerId": "1", "name": "Leanne Graham", "email": "Sincere@april.biz",
  "phone": "1-770-736-8031 x56442", "company": "Romaguera-Crona", "city": "Gwenborough" }
```

`mapping/open-tasks.jsonata` and `mapping/tasks.jsonata` give
`{"tasks":[{"taskId":"1","title":"…","done":false}]}`, the first one without
the tasks already done.

A smaller answer costs fewer tokens at every call and leaves the model less to
misread. Give the agent the fields it will use, under names that say what they
are.

### Things worth knowing

- **The description is the interface.** The model chooses a tool from its
  description and those of its arguments, so they say what the tool gives and
  when to use it, in plain words.
- **The declared type is not checked.** An agent that sends `"abc"` for an
  `integer` reaches the route. The route checks the id itself, because the
  path of the backend call is built from it.
- **Nothing of the call is forwarded.** `removeHeaders "*"` runs before the
  backend call, so neither the arguments nor the credentials of the agent
  reach the backend. Add the backend's own credentials explicitly if it needs
  them.
- **A session is opened by `initialize`.** A call without the
  `Mcp-Session-Id` of an open session is refused. Sessions are kept in memory:
  run one replica, or put the server behind a gateway that keeps a session on
  the replica that opened it.
- **Tools only.** Resources and prompts of the protocol need Camel components
  that this version of the runtime does not have yet.
- **`Accept-Encoding: gzip` is set on purpose**, for the reason given in the
  REST API over an HTTPS Backend template.

### Deploying on RMIA Platform

Create the integration from this template and set `customers.api.url` for each
environment. Then declare it in Agent Router as a tool server of an AI gateway,
with the path `/mcp`: agents reach its tools at the address of the gateway,
which checks who calls and which tools each caller may use. If the backend
needs credentials, store them in Secret Manager and reference them as
properties rather than writing them in `application.properties`.

## How to use

Every RMIA template is used the same way. A repository is created from it, adapted, then deployed as an integration whose settings — properties, secrets, storage, replicas — are given per environment. Only the values differ, listed below.

### Create the project

1. In **Integration Fabric**, go to **Integrations**, create a repository and choose **Create routes from template**.
2. In **Template Selection**, search for *MCP Tool Server over an HTTPS Backend*, or filter on the **RMIA** source, and select it. **What's included** lists what it brings.
3. In **Repo Configuration**, name the repository after what it will do in your company — `customer-tools`, not `mcp-tools-over-https` — then create. The Web IDE opens on it.
4. Adapt the routes to your systems if needed. The files and their roles are listed on the [Home](#how-it-works) page. Commit.

The repository is a copy, so later changes to the template do not reach it.

### Before the first deployment

- **Network** — the systems the integration calls reachable from the environment, through a private link for a system inside the company network.

### Deploy it

1. In **Runtime Manager**, go to **Integrations**, choose **Create Integration**, set **Source mode** to **Git** and choose the repository, then a branch in development or a release in test and production.
2. Keep **Expose HTTP Endpoint** on, then create.
3. Choose **Bind to environment**.
4. Under **Add Capability**, **Configuration**, add a property file holding the values of the table below for this environment.
5. In **Overview**, open the **Scaling** tab and set the replicas — one; with more, an agent session opened on one replica is unknown to the others.
6. Choose **Apply changes**. The environment builds the image from the repository and starts the integration.
7. To give its tools to agents, declare it as a tool server on an AI gateway in **Agent Router**, with the path `/mcp`.

A property changed later is applied when the integration restarts; with **Hot Reload** on, a change of the property file restarts it.

### Properties

The values in `application.properties` are defaults for running the project locally. In an environment, each is overridden by the property file of the integration, so write there only what differs.

| property | default | definition | explanation | how to change it |
|---|---|---|---|---|
| `customers.api.url` | `https://jsonplaceholder.typicode.com` | Base address of the backend. | The tools call `<url>/users/{id}` and `<url>/users/{id}/todos`; change the paths in the `tool-*.camel.yaml` files for another backend. | Property file of the integration, one per environment |
| `customers.api.timeout` | `3000` | Milliseconds before a backend call is abandoned. | Keep it under the 20 seconds after which the MCP server gives up on a tool. | Property file of the integration; the default suits most cases |

#### Properties of the project

Kept as they are; listed so that their role is known.

| property | value | definition | explanation |
|---|---|---|---|
| `camel.main.routes-include-pattern` | `classpath:routes/*.camel.yaml` | Files Camel loads as routes. | Every `routes/*.camel.yaml` file is loaded; a route written elsewhere is ignored. |
| `quarkus.http.port` | `8080` | Port the integration listens on. | The platform routes the traffic of the integration to this port. |
| `quarkus.otel.metrics.enabled` | `true` | Exports the metrics through OpenTelemetry. | RMIA Observe reads the route and JVM metrics from there. |
| `quarkus.camel.mcp-server.tags` | `customers` | Tags of the tool routes the MCP server publishes. | A route `ai-tool:` is a tool of the server when one of its `tags` is listed here; with no tag listed, the server publishes nothing. Read when the project is built. |
| `quarkus.mcp.server.http.root-path` | `/mcp` | Path the MCP server answers at. | The tool server declared in Agent Router points at this path. |

### Changing more than a value

- **A system, a path, a mapping** — change the route or the mapping file in the repository, commit, and apply a new build, because a property changes a value and leaves the flow as it is.
- **A property of your own** — add it to `application.properties` with a default, read it as `{{name}}` in a route, and set it per environment like the others.
- **A Camel component option** — any `camel.component.<component>.<option>` written in the property file configures that component, without changing the routes.
- **The error handling** — in the `configuration-*.camel.yaml` files, which set the exceptions retried, their number and delay, and where a message goes after them.

## Enterprise use cases

The template turns calls to a system you already run into tools an AI agent can use, without giving the agent the system itself, its credentials or its whole answers.

### Customer context for a support assistant (telecom)

Support agents work with an assistant that drafts answers. To draft well it needs the customer's plan and open tickets, held by a CRM whose API returns two hundred fields per customer.

| Role | System | Hosting | Protocol |
|---|---|---|---|
| Caller | Support assistant, through the AI gateway | Cloud | MCP over HTTPS, token of the assistant |
| Backend | CRM REST API | SaaS | HTTPS, JSON, OAuth 2 |

- **Adapt** — `customers.api.url`, the paths in the `tool-*.camel.yaml` files, the mappings down to the dozen fields a support answer uses; the CRM token as a stored configuration.
- **Why this template** — the assistant never holds the CRM token, and the mapping decides what it can read: no payment data, no internal notes.

### Order status for a sales assistant (wholesale)

Sales representatives ask an assistant where an order stands. The answer is in the ERP, behind an API hosted in the company network and reachable through a private link.

| Role | System | Hosting | Protocol |
|---|---|---|---|
| Caller | Sales assistant, through the AI gateway | Cloud | MCP over HTTPS |
| Backend | ERP order API | Company data centre, private link | HTTPS, JSON, API key |

- **Adapt** — a tool `get_order_status` with `orderNumber` as a `string`, its check against the format of the order numbers, a mapping to status, promised date and carrier.
- **Watch out** — keep `customers.api.timeout` short: an agent that waits twenty seconds for a tool makes the whole conversation feel broken.

### Read-only tools over a system of record (public sector)

A case-handling assistant must look up a citizen's file but must never change it. The file system has one API for both reading and writing.

| Role | System | Hosting | Protocol |
|---|---|---|---|
| Caller | Case-handling assistant, through the AI gateway | Sovereign cloud | MCP over HTTPS, rights per tool |
| Backend | Case management API | Ministry data centre | HTTPS, JSON, mutual TLS |

- **Adapt** — one tool per lookup, each a `GET`; the client certificate as a stored configuration.
- **Why this template** — the agent can only do what a route does. No route writes, so no prompt can make the agent write; the rights of each caller per tool are set on the AI gateway.
