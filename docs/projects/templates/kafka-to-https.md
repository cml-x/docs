---
title: "Kafka Records to an HTTPS Service"
sidebar_label: "Kafka Records to an HTTPS Service"
description: "Delivers Kafka records to an HTTPS service, with refusals parked at once and failures retried with exponential back-off, then a dead letter topic."
keywords: ["apache camel", "camel yaml dsl", "integration template", "kafka", "https", "dead-letter-topic", "retry"]
---

Kafka records delivered to an HTTPS service, with retries and a dead letter topic.

Template `kafka-to-https` of the [RMIA Template Reference](/projects/template-catalog), category **Events and messaging**. To start a repository from it, see [Create from a template](/projects/tasks/create-from-a-template).

## How it works

Each record of a topic is posted to a service over HTTPS, in order. Whether the
service accepted the record, refused it for good or failed for now decides
what happens next. A record that cannot be delivered never blocks the ones behind
it, because it is parked on a dead letter topic, intact, with the reason.

### Files

Under `src/main/resources`, one file per route, error handling configuration and REST contract, all loaded by `camel.main.routes-include-pattern = classpath:routes/*.camel.yaml`.

| file | what it holds |
|---|---|
| `routes/configuration-delivery-failures.camel.yaml` | error handling `delivery-failures`: A record whose delivery keeps failing is retried with an exponential back-off, then parked on the dead letter topic, so that it does not hold back ... |
| `routes/configuration-failures-go-to-the-caller.camel.yaml` | error handling `failures-go-to-the-caller`: A delivery attempt handles none of its errors, so that the calling route sees them and retries the attempt as a whole. |
| `routes/route-deliver-order.camel.yaml` | route `deliver-order`: One delivery attempt. |
| `routes/route-kafka-to-https.camel.yaml` | route `kafka-to-https`: Sends every record of the topic to the target service over HTTPS. |
| `application.properties` | configuration, every value overridable per environment |

### Error handling

| the service answers | why | what happens |
|---|---|---|
| 2xx | accepted | logged `order.delivered`, offset committed |
| 4xx | the order itself is refused; sending it again gets the same answer | parked at once, `x-parking-reason: refused by the target with HTTP 404` |
| 5xx | the service is failing now | retried 3 times (2 s, 4 s, 8 s), then parked, `x-parking-reason: target failed with HTTP 503` |
| nothing (unreachable, TLS, timeout) | network | same as 5xx, with the exception message as the reason |

A parked record is the record as it was consumed — same value — on
`{{kafka.dead-letter-topic}}`, with the `x-parking-reason` header. Replaying it
is producing it again to `{{kafka.topic}}` once the cause is fixed.

#### Why the delivery is a route of its own

Camel retries **the step that failed**, not the whole route. The step that
fails on a 5xx is the `throwException`; retried on its own, it would fail again
without calling the service. Moving the call into `direct:deliver-order` makes
the failing step of the consuming route the `to: direct:deliver-order`, so each
retry is a full new attempt.

Two details make that work:

- the delivery route has `noErrorHandler` (through the
  `failures-go-to-the-caller` route configuration). With the default error
  handler, the exception would be marked as already handled there and the
  consuming route would never retry it;
- the delivery route starts by putting the original order back in the body,
  since a failed attempt leaves the service's error answer there.

### Configuration

| property | default | what it is |
|---|---|---|
| `kafka.brokers` | `localhost:9092` | bootstrap servers |
| `kafka.topic` | `orders.created` | topic consumed |
| `kafka.group-id` | `orders-to-https` | consumer group; offsets are kept per group |
| `kafka.dead-letter-topic` | `orders.created.dlq` | where undeliverable records go |
| `target.api.url` | `https://jsonplaceholder.typicode.com/posts` | URL the records are posted to |
| `delivery.max-redeliveries` | `3` | retries of a failed delivery |
| `delivery.redelivery-delay` | `2000` | first retry delay, doubled each time |
| `delivery.max-redelivery-delay` | `60000` | longest delay between two retries |

While a record is being retried, the partition waits, because records are delivered in
order. Keep `max-redeliveries × delay` well below the consumer's
`max.poll.interval.ms` (5 minutes by default).

### Things worth knowing

- **Kafka headers are `CamelKafka*` in Camel 4**, namely `CamelKafkaKey`,
  `CamelKafkaPartition`, `CamelKafkaOffset`, `CamelKafkaTopic`.
- **Nothing from the record reaches the service as an HTTP header**, because
  `removeHeaders "*"` runs before the call.
- **`Accept-Encoding: gzip` is set on purpose.** Otherwise the HTTP client
  offers Brotli, which needs a native decoder the runtime may not have.

### Deploying on RMIA Platform

Create the integration from this template, set the brokers, topics and target
URL for each environment, and keep the target's credentials in Secret Manager.
A record on the dead letter topic is an order that was not delivered, so monitor that topic.

## How to use

Every RMIA template is used the same way. A repository is created from it, adapted, then deployed as an integration whose settings — properties, secrets, storage, replicas — are given per environment. Only the values differ, listed below.

### Create the project

1. In **Integration Fabric**, go to **Integrations**, create a repository and choose **Create routes from template**.
2. In **Template Selection**, search for *Kafka Records to an HTTPS Service*, or filter on the **RMIA** source, and select it. **What's included** lists what it brings.
3. In **Repo Configuration**, name the repository after what it will do in your company — `orders-to-wms`, not `kafka-to-https` — then create. The Web IDE opens on it.
4. Adapt the routes to your systems if needed. The files and their roles are listed on the [Home](#how-it-works) page. Commit.

The repository is a copy, so later changes to the template do not reach it.

### Before the first deployment

- **Kafka topics** — the topics named by `kafka.topic`, `kafka.dead-letter-topic`, created on the cluster.
- **Network** — the systems the integration calls reachable from the environment, through a private link for a system inside the company network.

### Deploy it

1. In **Runtime Manager**, go to **Integrations**, choose **Create Integration**, set **Source mode** to **Git** and choose the repository, then a branch in development or a release in test and production.
2. Turn **Expose HTTP Endpoint** off — this integration answers no HTTP call except its health checks — then create.
3. Choose **Bind to environment**.
4. Under **Add Capability**, **Configuration**, add a property file holding the values of the table below for this environment.
5. In **Overview**, open the **Scaling** tab and set the replicas — up to the partitions of the topic.
6. Choose **Apply changes**. The environment builds the image from the repository and starts the integration.

A property changed later is applied when the integration restarts; with **Hot Reload** on, a change of the property file restarts it.

### Properties

The values in `application.properties` are defaults for running the project locally. In an environment, each is overridden by the property file of the integration, so write there only what differs.

| property | default | definition | explanation | how to change it |
|---|---|---|---|---|
| `kafka.brokers` | `localhost:9092` | Kafka bootstrap servers. | Comma-separated `host:port`. A secured cluster also needs `camel.component.kafka.security-protocol`, `sasl-mechanism` and `sasl-jaas-config` in the same property file, the JAAS configuration from a stored configuration. | Property file of the integration, one per environment |
| `kafka.topic` | `orders.created` | Topic consumed. | — | Property file of the integration, one per environment |
| `kafka.group-id` | `orders-to-https` | Consumer group. | Two integrations with the same group share the records; with different groups, each gets all of them. | Property file of the integration, one per environment |
| `kafka.dead-letter-topic` | `orders.created.dlq` | Topic of the records that could not be delivered. | Watch it, because a record there is an order the target never received. | Property file of the integration, one per environment |
| `target.api.url` | `https://jsonplaceholder.typicode.com/posts` | Address the records are posted to. | — | Property file of the integration, one per environment |
| `delivery.max-redeliveries` | `3` | Retries of a failed delivery (429, 5xx, network). | A refusal (other 4xx) is not retried and goes to the dead letter topic at once. | Property file of the integration; the default suits most cases |
| `delivery.redelivery-delay` | `2000` | Milliseconds before the first retry, doubled each time. | — | Property file of the integration; the default suits most cases |
| `delivery.max-redelivery-delay` | `60000` | Longest delay between two retries. | — | Property file of the integration; the default suits most cases |

#### Properties of the project

Kept as they are; listed so that their role is known.

| property | value | definition | explanation |
|---|---|---|---|
| `camel.main.routes-include-pattern` | `classpath:routes/*.camel.yaml` | Files Camel loads as routes. | Every `routes/*.camel.yaml` file is loaded; a route written elsewhere is ignored. |
| `quarkus.kafka.devservices.enabled` | `false` | Stops Quarkus from starting a Kafka container of its own in dev mode. | The integration always uses the brokers it is given. |
| `quarkus.otel.metrics.enabled` | `true` | Exports the metrics through OpenTelemetry. | RMIA Observe reads the route and JVM metrics from there. |

### Changing more than a value

- **A system, a path, a mapping** — change the route or the mapping file in the repository, commit, and apply a new build, because a property changes a value and leaves the flow as it is.
- **A property of your own** — add it to `application.properties` with a default, read it as `{{name}}` in a route, and set it per environment like the others.
- **A Camel component option** — any `camel.component.<component>.<option>` written in the property file configures that component, without changing the routes.
- **The error handling** — in the `configuration-*.camel.yaml` files, which set the exceptions retried, their number and delay, and where a message goes after them.

## Enterprise use cases

The template delivers events to a system that only takes HTTP calls, retrying it while it is down and setting aside what it refuses.

### Orders to a warehouse management system (retail, logistics)

The order service publishes each paid order on Kafka. The warehouse management system is a SaaS that receives orders through a REST API and has maintenance windows on Sunday nights.

| Role | System | Hosting | Protocol |
|---|---|---|---|
| Source | Kafka topic `orders.paid` | Company cluster | Kafka |
| Target | WMS order API | SaaS | HTTPS, JSON, OAuth 2 client credentials |

- **Adapt** — `target.api.url`, the mapping to the WMS order format, the token.
- **Why this template** — during maintenance the orders wait in Kafka and are retried; an order the WMS refuses (unknown article) goes to the dead letter topic for the support team.

### Customer notifications through a messaging provider (telecom, services)

Business events — invoice available, appointment confirmed — must become SMS or e-mails sent by a messaging provider's API.

| Role | System | Hosting | Protocol |
|---|---|---|---|
| Source | Kafka topic `notifications.requested` | Cloud | Kafka |
| Target | SMS and e-mail API (Twilio, Brevo…) | SaaS | HTTPS, JSON, API key |

- **Adapt** — the mapping to the provider's message format, `delivery.max-redeliveries` within the provider's rate limit.

### Claims to a legacy policy system's REST adapter (insurance)

New claims are captured by a modern front and published on Kafka. The policy administration system is a legacy application with a REST adapter that only one team maintains and that is often slow.

| Role | System | Hosting | Protocol |
|---|---|---|---|
| Source | Kafka topic `claims.submitted` | On-premise cluster | Kafka |
| Target | REST adapter of the policy system | On-premise, legacy | HTTPS inside the network |

- **Adapt** — longer `delivery.max-redelivery-delay`; the consumer group kept across deployments.

### When it does not fit

- When several calls must be made in order for one event, see [`deal-won-to-erp`](/projects/templates/deal-won-to-erp).
- If the target speaks SOAP, add the envelope of [`soap-to-rest-facade`](/projects/templates/soap-to-rest-facade) before the call.
