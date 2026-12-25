---
title: "CRM Webhooks to Kafka"
sidebar_label: "CRM Webhooks to Kafka"
description: "CRM webhooks to Kafka with a shared token, a schema, duplicate events answered without republishing, one topic per event family, 503 when Kafka is down."
keywords: ["apache camel", "camel yaml dsl", "integration template", "crm", "webhook", "kafka", "idempotent-consumer"]
---

CRM webhooks to Kafka with a shared token, a schema, duplicate events and routing by event family.

Template `crm-webhook-to-kafka` of the [RMIA Template Reference](/projects/template-catalog), category **CRM**. To start a repository from it, see [Create from a template](/projects/tasks/create-from-a-template).

## How it works

A CRM announces its changes by calling a webhook, for instance for a contact created or a deal won.
It sends again when it is not sure the call arrived, and it gives up after a few
failures. This integration accepts those calls quickly, refuses the ones that do
not come from the CRM, answers duplicates without publishing them twice, and
puts each event on the topic of its family, keyed by the CRM record, so that the
events of one record stay in order.

### Files

Under `src/main/resources`, one file per route, error handling configuration and REST contract, all loaded by `camel.main.routes-include-pattern = classpath:routes/*.camel.yaml`.

| file | what it holds |
|---|---|
| `routes/beans.camel.yaml` | beans: `receivedEvents` |
| `routes/configuration-failures-go-to-the-caller.camel.yaml` | error handling `failures-go-to-the-caller`: Publishing handles none of its errors, so that the receiving route sees a Kafka failure and answers 503. |
| `routes/configuration-kafka-unavailable.camel.yaml` | error handling `kafka-unavailable`: When Kafka cannot take the event, it is forgotten as received and the CRM is told to send it again, which it does on its own. |
| `routes/route-publish-crm-event.camel.yaml` | route `publish-crm-event`: Publishes the event to the topic of its family, keyed by the CRM record it is about, so that the events of one record stay in order. |
| `routes/route-receive-crm-event.camel.yaml` | route `receive-crm-event`: Checks who sent the event and that it is well formed, drops one already received, and publishes the others to the topic of their family. |
| `routes/webhooks-api.camel.yaml` | REST contract: POST /webhooks/crm |
| `schema/crm-event.schema.json` | JSON Schema the input is validated against |
| `application.properties` | configuration, every value overridable per environment |

### Error handling

| what happens | the CRM gets |
|---|---|
| wrong or missing token | 401; the body is not even validated |
| event without `eventId`, `type`, `occurredAt` or `data.id` | 400 |
| the same `eventId` again | 200 `duplicate`, nothing published |
| Kafka cannot take the event within `kafka.max-block-ms` | 503 with `Retry-After: 30`; the event is removed from the received ones |
| the CRM sends it again once Kafka is back | 202, published |

#### Forgetting an event that was not published

The idempotent repository records an event as received when the route ends
well. A Kafka failure is handled (the route answers 503), so the route ends
well. Without the `remove`, the CRM's next attempt would be taken for a
duplicate and the event lost. Stopping Kafka in a test gave a 503, then the resend was
published and the third send answered as a duplicate.

#### The memory of received events

`receivedEvents` is a `MemoryIdempotentRepository` of 1000 ids, lost on restart, so
an event resent after a restart is published again. Consumers should use
`eventId` too; for a durable memory, use a JDBC or Redis repository instead.

### The token

The token is compared as it is sent. A CRM that signs its webhooks (an HMAC of
the body) should be checked that way instead; Camel's YAML DSL has no HMAC
function, which needs a small processor.

### Configuration

| property | default | what it is |
|---|---|---|
| `webhook.token` | `${CRM_WEBHOOK_TOKEN}` | expected value of `X-Webhook-Token` |
| `kafka.brokers` | `localhost:9092` | bootstrap servers |
| `kafka.topic.contacts` / `kafka.topic.deals` / `kafka.topic.other` | `crm.contacts` / `crm.deals` / `crm.events.other` | topics |
| `kafka.max-block-ms`, `request-timeout-ms`, `delivery-timeout-ms` | `5000`, `5000`, `10000` | kept short, so that the CRM gets its answer before it times out |

### Deploying on RMIA Platform

Create the integration from this template, keep the token in Secret Manager as
`CRM_WEBHOOK_TOKEN`, publish `/webhooks/crm` on a gateway in API Manager, and
give the CRM that address and token.

## How to use

Every RMIA template is used the same way. A repository is created from it, adapted, then deployed as an integration whose settings — properties, secrets, storage, replicas — are given per environment. Only the values differ, listed below.

### Create the project

1. In **Integration Fabric**, go to **Integrations**, create a repository and choose **Create routes from template**.
2. In **Template Selection**, search for *CRM Webhooks to Kafka*, or filter on the **RMIA** source, and select it. **What's included** lists what it brings.
3. In **Repo Configuration**, name the repository after what it will do in your company — `crm-events-ingest`, not `crm-webhook-to-kafka` — then create. The Web IDE opens on it.
4. Adapt the routes to your systems if needed. The files and their roles are listed on the [Home](#how-it-works) page. Commit.

The repository is a copy, so later changes to the template do not reach it.

### Before the first deployment

- **Secrets** — a stored configuration in Secret Manager holding `CRM_WEBHOOK_TOKEN`, available in the environment.
- **Kafka topics** — the topics named by `kafka.topic.contacts`, `kafka.topic.deals`, `kafka.topic.other`, created on the cluster.
- **Network** — the systems the integration calls reachable from the environment, through a private link for a system inside the company network.

### Deploy it

1. In **Runtime Manager**, go to **Integrations**, choose **Create Integration**, set **Source mode** to **Git** and choose the repository, then a branch in development or a release in test and production.
2. Keep **Expose HTTP Endpoint** on, then create.
3. Choose **Bind to environment**.
4. Under **Add Capability**, **Configuration**, add a property file holding the values of the table below for this environment.
5. Under **Add Capability**, **Environment**, add one line per secret, read from the stored configuration — `CRM_WEBHOOK_TOKEN=secret:<configuration>/<key>`.
6. In **Overview**, open the **Scaling** tab and set the replicas — two or more; each recognises the duplicates it received.
7. Choose **Apply changes**. The environment builds the image from the repository and starts the integration.
8. To call it from outside the environment, publish it on a gateway in **API Manager**.

A property changed later is applied when the integration restarts; with **Hot Reload** on, a change of the property file restarts it.

### Properties

The values in `application.properties` are defaults for running the project locally. In an environment, each is overridden by the property file of the integration, so write there only what differs.

| property | default | definition | explanation | how to change it |
|---|---|---|---|---|
| `webhook.token` | `${CRM_WEBHOOK_TOKEN:}` | Token the CRM sends in `X-Webhook-Token`. | The same value is set in the webhook configuration of the CRM. | Stored configuration in Secret Manager, given to the integration as the environment variable `CRM_WEBHOOK_TOKEN` |
| `kafka.brokers` | `localhost:9092` | Kafka bootstrap servers. | Comma-separated `host:port`. A secured cluster also needs `camel.component.kafka.security-protocol`, `sasl-mechanism` and `sasl-jaas-config` in the same property file, the JAAS configuration from a stored configuration. | Property file of the integration, one per environment |
| `kafka.topic.contacts` | `crm.contacts` | Topic of the `contact.*` events. | Create it before the first deployment. | Property file of the integration, one per environment |
| `kafka.topic.deals` | `crm.deals` | Topic of the `deal.*` events. | Create it before the first deployment. | Property file of the integration, one per environment |
| `kafka.topic.other` | `crm.events.other` | Topic of the other events. | Create it before the first deployment. | Property file of the integration, one per environment |
| `kafka.max-block-ms` | `5000` | Milliseconds a publication waits for Kafka metadata. | Kept short so that the CRM gets 503 before its own timeout. | Property file of the integration; the default suits most cases |
| `kafka.request-timeout-ms` | `5000` | Milliseconds a request waits for the broker. | — | Property file of the integration; the default suits most cases |
| `kafka.delivery-timeout-ms` | `10000` | Milliseconds a record may take to be delivered. | — | Property file of the integration; the default suits most cases |

#### Properties of the project

Kept as they are; listed so that their role is known.

| property | value | definition | explanation |
|---|---|---|---|
| `camel.main.routes-include-pattern` | `classpath:routes/*.camel.yaml` | Files Camel loads as routes. | Every `routes/*.camel.yaml` file is loaded; a route written elsewhere is ignored. |
| `camel.rest.component` | `platform-http` | HTTP server the REST DSL runs on. | `platform-http` is the server of the runtime, the one the platform exposes. |
| `quarkus.http.port` | `8080` | Port the integration listens on. | The platform routes the traffic of the integration to this port. |
| `quarkus.kafka.devservices.enabled` | `false` | Stops Quarkus from starting a Kafka container of its own in dev mode. | The integration always uses the brokers it is given. |
| `quarkus.otel.metrics.enabled` | `true` | Exports the metrics through OpenTelemetry. | RMIA Observe reads the route and JVM metrics from there. |

### Changing more than a value

- **A system, a path, a mapping** — change the route or the mapping file in the repository, commit, and apply a new build, because a property changes a value and leaves the flow as it is.
- **A property of your own** — add it to `application.properties` with a default, read it as `{{name}}` in a route, and set it per environment like the others.
- **A Camel component option** — any `camel.component.<component>.<option>` written in the property file configures that component, without changing the routes.
- **The error handling** — in the `configuration-*.camel.yaml` files, which set the exceptions retried, their number and delay, and where a message goes after them.

## Enterprise use cases

The template turns the webhooks of a SaaS application into events the whole company can consume, each once, by family.

### CRM events for the rest of the company (B2B services)

Several systems need to know what happens in the CRM. Billing needs it when a deal is won, support when a contact changes, marketing when a lead is qualified. Each used to poll the CRM on its own.

| Role | System | Hosting | Protocol |
|---|---|---|---|
| Caller | CRM outgoing webhooks (HubSpot, Pipedrive, Salesforce outbound messages through a relay) | SaaS | HTTPS, JSON, shared token |
| Target | Kafka `crm.contacts`, `crm.deals`, `crm.events.other` | Company cluster | Kafka |

- **Adapt** — the schema to the CRM's payload, the routing on its event type field.
- **Why this template** — the CRM's retries do not become duplicate events; an event the integration could not publish is sent again by the CRM.

### Payment provider notifications (e-commerce)

The payment service provider calls a webhook for each payment authorised, captured or refunded.

| Role | System | Hosting | Protocol |
|---|---|---|---|
| Caller | Payment provider webhooks (Stripe, Adyen…) | SaaS | HTTPS, JSON, signed |
| Target | Kafka `payments.*` | Cloud | Kafka |

- **Adapt** — the signature check, because these providers sign the body with an HMAC, which needs a small processor in place of the token comparison.

### Field service app events (utilities, maintenance)

Technicians close interventions in a field service SaaS; the ERP and the customer portal need to know.

| Role | System | Hosting | Protocol |
|---|---|---|---|
| Caller | Field service management webhooks | SaaS | HTTPS, JSON |
| Target | Kafka `interventions.*`, read by the on-premise ERP connector | On-premise cluster, through a private link | Kafka |

- **Adapt** — event families `intervention.*`, `appointment.*`; a durable idempotent repository if the SaaS resends after hours.

### When it does not fit

- A SaaS that has no webhooks is polled with [`timer-http-to-kafka`](/projects/templates/timer-http-to-kafka).
- When one event must trigger calls to other systems, consume the topic with [`deal-won-to-erp`](/projects/templates/deal-won-to-erp) or [`kafka-to-https`](/projects/templates/kafka-to-https).
