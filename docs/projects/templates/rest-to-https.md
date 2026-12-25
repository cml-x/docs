---
title: "REST API over an HTTPS Backend"
sidebar_label: "REST API over an HTTPS Backend"
description: "REST API answered by an HTTPS backend, with request validation, circuit breaker with timeout and fallback, JSONata mapping and statuses for every failure."
keywords: ["apache camel", "camel yaml dsl", "integration template", "rest", "api", "https", "circuit-breaker", "jsonata"]
---

REST API over an HTTPS backend, with a circuit breaker.

Template `rest-to-https` of the [RMIA Template Reference](/projects/template-catalog), category **APIs**. To start a repository from it, see [Create from a template](/projects/tasks/create-from-a-template).

## How it works

A contract you own, served by the integration, answered by a system you do not
own. The integration validates the request, calls the backend over HTTPS behind
a circuit breaker, maps the answer to its own model, and turns every way the
backend can fail into an HTTP status the caller can act on.

### Routes

| route | from | role |
|---|---|---|
| `customers-api` (`rest:`) | `GET /api/customers/{customerId}` | the contract; hands over to `direct:get-customer` |
| `get-customer` | `direct:get-customer` | validates the id, calls the lookup, returns only the status and `Content-Type` |
| `look-up-customer` | `direct:look-up-customer` | the HTTPS call behind the circuit breaker, and the mapping |

The REST DSL is code-first. To publish the API from a contract instead, replace
the `rest:` block with `rest: openApi: specification: api/<file>.json` and keep
the routes, whose `direct:` names become the `operationId`s.

### Files

Under `src/main/resources`, one file per route, error handling configuration and REST contract, all loaded by `camel.main.routes-include-pattern = classpath:routes/*.camel.yaml`.

| file | what it holds |
|---|---|
| `routes/customers-api.camel.yaml` | REST contract: GET /api/customers/\{customerId\} |
| `routes/route-get-customer.camel.yaml` | route `get-customer`: Answers a customer lookup by calling the customer system over HTTPS, behind a circuit breaker, and reshaping its answer. |
| `routes/route-look-up-customer.camel.yaml` | route `look-up-customer`: Calls the customer system. |
| `mapping/customer.jsonata` | JSONata mapping |
| `application.properties` | configuration, every value overridable per environment |

### Error handling

| what happens | where it is handled | the caller gets |
|---|---|---|
| id is not a number (`abc`, `1 or 1`) | `choice` `!regex '^[0-9]{1,10}$'`, before any call | `400 {"error":"customer_id.invalid"}` |
| backend answers 404 | `choice` on `CamelHttpResponseCode` | `404 {"error":"customer.not_found"}` |
| backend answers another 4xx | `choice`, `range '400..499'` | `502 {"error":"customer_system.refused","status":…}` |
| backend answers 5xx | `filter` → `throwException`, counted by the breaker | `503 {"error":"customer_system.unavailable"}` |
| backend unreachable, TLS error | exception inside `circuitBreaker` | `503` |
| backend slower than `customers.api.timeout` | breaker timeout | `503` |
| breaker open (too many failures) | `circuitBreaker` short-circuits, no call made | `503`, in milliseconds |

`throwExceptionOnFailure: false` keeps the backend's status in
`CamelHttpResponseCode`, so a 404 is an answer and not a failure, and it does not
count against the breaker. Only 5xx, network errors and timeouts do.

With the defaults, five calls are looked at; if half of them fail the breaker
opens for 30 s, then lets one call through to test the backend
(`successThreshold: 1`).

### Configuration

| property | default | what it is |
|---|---|---|
| `customers.api.url` | `https://jsonplaceholder.typicode.com` | base URL of the customer system |
| `customers.api.timeout` | `3000` | ms before a call is abandoned and counted as failed |
| `customers.breaker.calls` | `5` | `requestVolumeThreshold`: calls looked at before the breaker can open |
| `customers.breaker.failure-ratio` | `50` | `failureRatio`: % of failures that opens it |
| `customers.breaker.open-for` | `30000` | `delay`: ms the breaker stays open |
| `camel.rest.component` | `platform-http` | the HTTP server the contract is served on |
| `quarkus.http.port` | `8080` | port |

### What the mapping does

`src/main/resources/mapping/customer.jsonata` keeps the fields this API exposes
and flattens the nested ones:

```json
{ "customerId": "1", "name": "Leanne Graham", "email": "Sincere@april.biz",
  "phone": "1-770-736-8031 x56442", "company": "Romaguera-Crona", "city": "Gwenborough" }
```

### Things worth knowing

- **Caller headers are not forwarded.** `removeHeaders "*"` (keeping
  `customerId`) runs before the call, so the caller's `Authorization` never reaches
  the backend. Add the backend's own credentials explicitly if it needs them.
- **`Accept-Encoding: gzip` is set on purpose.** Without it the HTTP client
  offers Brotli, the backend may answer in Brotli, and decoding it needs a
  native library the runtime may not load (`UnsatisfiedLinkError` in
  `brotli4j`).
- **No OGNL in the expressions.** `${exception.statusCode}` or
  `${body.length()}` need the `bean` language, which is not in the build. The
  routes read headers and properties by name instead.
- The circuit breaker extension in the Quarkus platform is MicroProfile Fault
  Tolerance (`faultToleranceConfiguration`); Resilience4j is not available there.

### Deploying on RMIA Platform

Create the integration from this template, set `customers.api.url` for each
environment, and expose it on a gateway in API Manager. If the backend needs
credentials, store them in Secret Manager and reference them as properties
rather than writing them in `application.properties`.

## How to use

Every RMIA template is used the same way. A repository is created from it, adapted, then deployed as an integration whose settings — properties, secrets, storage, replicas — are given per environment. Only the values differ, listed below.

### Create the project

1. In **Integration Fabric**, go to **Integrations**, create a repository and choose **Create routes from template**.
2. In **Template Selection**, search for *REST API over an HTTPS Backend*, or filter on the **RMIA** source, and select it. **What's included** lists what it brings.
3. In **Repo Configuration**, name the repository after what it will do in your company — `customer-profile-api`, not `rest-to-https` — then create. The Web IDE opens on it.
4. Adapt the routes to your systems if needed. The files and their roles are listed on the [Home](#how-it-works) page. Commit.

The repository is a copy, so later changes to the template do not reach it.

### Before the first deployment

- **Network** — the systems the integration calls reachable from the environment, through a private link for a system inside the company network.

### Deploy it

1. In **Runtime Manager**, go to **Integrations**, choose **Create Integration**, set **Source mode** to **Git** and choose the repository, then a branch in development or a release in test and production.
2. Keep **Expose HTTP Endpoint** on, then create.
3. Choose **Bind to environment**.
4. Under **Add Capability**, **Configuration**, add a property file holding the values of the table below for this environment.
5. In **Overview**, open the **Scaling** tab and set the replicas — two or more.
6. Choose **Apply changes**. The environment builds the image from the repository and starts the integration.
7. To call it from outside the environment, publish it on a gateway in **API Manager**.

A property changed later is applied when the integration restarts; with **Hot Reload** on, a change of the property file restarts it.

### Properties

The values in `application.properties` are defaults for running the project locally. In an environment, each is overridden by the property file of the integration, so write there only what differs.

| property | default | definition | explanation | how to change it |
|---|---|---|---|---|
| `customers.api.url` | `https://jsonplaceholder.typicode.com` | Base address of the backend. | The integration calls `<url>/users/{id}`; change the path in `route-get-customer.camel.yaml` for another backend. | Property file of the integration, one per environment |
| `customers.api.timeout` | `3000` | Milliseconds before a backend call is abandoned. | Counted as a failure by the circuit breaker; keep it under the timeout of the API callers. | Property file of the integration; the default suits most cases |
| `customers.breaker.calls` | `5` | Calls the circuit breaker looks at before it can open. | Fewer calls open it sooner on a quiet API. | Property file of the integration; the default suits most cases |
| `customers.breaker.failure-ratio` | `50` | Percentage of failed calls that opens the circuit. | Once open, the integration answers with its fallback without calling the backend. | Property file of the integration; the default suits most cases |
| `customers.breaker.open-for` | `30000` | Milliseconds the circuit stays open before a trial call. | Long enough for the backend to recover, short enough not to refuse traffic for nothing. | Property file of the integration; the default suits most cases |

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

The template puts a contract you own in front of a system you do not own, and keeps that system's failures from reaching your callers as they are.

### Customer profile API for a mobile banking app (banking)

The mobile app needs a customer's profile. The profile lives in the core banking system, behind a REST API that the bank's provider hosts and that slows down every evening during batch processing.

| Role | System | Hosting | Protocol |
|---|---|---|---|
| Caller | Mobile app, through the API gateway | SaaS edge | HTTPS, JSON, OAuth 2 |
| Backend | Core banking REST API | Provider's data centre | HTTPS, JSON, mutual TLS |

- **Adapt** — `customers.api.url`, the path in `route-get-customer`, the JSONata mapping to the app's model; the client certificate as a stored configuration.
- **Why this template** — during the batch window the circuit opens and the app gets a fast, explicit answer instead of a spinner; the bank's backend is not hammered while it recovers.

### Product availability for an e-commerce front (retail)

The storefront shows stock per store. Stock comes from a warehouse management system, a SaaS whose API has a strict rate limit and occasional 503s.

| Role | System | Hosting | Protocol |
|---|---|---|---|
| Caller | Storefront back end | Cloud | HTTPS, JSON |
| Backend | WMS SaaS API | SaaS | HTTPS, JSON, API key |

- **Adapt** — the URL and the API key header, the mapping to `{sku, store, available}`, a shorter `customers.api.timeout` so that the page never waits more than a second.
- **Watch out** — cache the answer at the gateway for a few seconds when the rate limit is tight.

### Supplier data for a procurement portal (manufacturing)

Buyers look up supplier details held in an on-premise MDM application, published by the IT team as a REST service inside the company network.

| Role | System | Hosting | Protocol |
|---|---|---|---|
| Caller | Procurement portal | Cloud | HTTPS, JSON |
| Backend | Master data management | On-premise | HTTPS inside the network, through a private link |

- **Adapt** — the URL of the internal service reached through a private link, the mapping that hides internal codes.

### When it does not fit

- When the answer needs several backends at once, see [`price-aggregator-api`](/projects/templates/price-aggregator-api).
- For a backend that speaks SOAP, see [`soap-to-rest-facade`](/projects/templates/soap-to-rest-facade).
- If the call writes and must not be lost when the backend is down, put the request on Kafka and deliver it with [`kafka-to-https`](/projects/templates/kafka-to-https).
