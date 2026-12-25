---
title: "Scheduled HTTPS Poll to Kafka"
sidebar_label: "Scheduled HTTPS Poll to Kafka"
description: "Polls an HTTPS source every minute and publishes each item once to Kafka by state, using split, idempotent consumer, choice and dead letter channel."
keywords: ["apache camel", "camel yaml dsl", "integration template", "kafka", "scheduler", "https", "dead-letter-channel", "idempotent-consumer"]
---

Scheduled HTTPS poll published to Kafka, with a dead letter channel.

Template `timer-http-to-kafka` of the [RMIA Template Reference](/projects/template-catalog), category **Events and messaging**. To start a repository from it, see [Create from a template](/projects/tasks/create-from-a-template).

## How it works

A timer reads a source system over HTTPS every minute. Each item of the answer
is published to Kafka once, on the topic that matches its state, keyed by its
id. When the source cannot be read, the poll is retried, then reported on an
error topic.

### Files

Under `src/main/resources`, one file per route, error handling configuration and REST contract, all loaded by `camel.main.routes-include-pattern = classpath:routes/*.camel.yaml`.

| file | what it holds |
|---|---|
| `routes/beans.camel.yaml` | beans: `publishedTodos` |
| `routes/configuration-poll-failures.camel.yaml` | error handling `poll-failures`: A poll that keeps failing, or an item that cannot be published, ends on the error topic with what was being done, after retries with an exponential... |
| `routes/route-poll-and-publish.camel.yaml` | route `poll-and-publish`: Every minute, reads the source system over HTTPS, logs what it answered, and publishes each item it has not published yet to the topic of its state. |
| `application.properties` | configuration, every value overridable per environment |

### Error handling

| what happens | what the route does | where to look |
|---|---|---|
| source answers 4xx/5xx | `HttpOperationFailedException`, retried 3 times with 2 s, 4 s, 8 s | `WARN … On delivery attempt: n` |
| still failing | the dead letter channel publishes the `poll.failed` event | topic `{{kafka.error-topic}}` |
| source unreachable | same as above | same |
| an item cannot be published | retried, then that item goes to the error topic; the other items carry on | same |
| an item was already published | skipped by the `idempotentConsumer` | nothing is published |

The body is set to a `poll.failed` event *before* the HTTP call on purpose, because a
dead letter channel sends the message as it is at the moment of failure, and a
timer message is otherwise empty.

### Idempotency, and its limit

`publishedTodos` is a `MemoryIdempotentRepository`, declared in the route file:

```yaml
- beans:
    - name: publishedTodos
      type: org.apache.camel.support.processor.idempotent.MemoryIdempotentRepository
```

It remembers the last 1000 ids **in memory**, so a restart forgets them and the
first poll after it republishes everything. When that matters, replace it with
a persistent repository (JDBC, Infinispan, Redis, Kafka) of the same interface.

### Configuration

| property | default | what it is |
|---|---|---|
| `source.api.url` | `https://jsonplaceholder.typicode.com/todos?_limit=10` | URL polled; must answer a JSON array of objects with `id` and `completed` |
| `poll.period` | `60000` | ms between polls |
| `poll.delay` | `5000` | ms before the first poll |
| `poll.max-redeliveries` | `3` | retries of a failed poll |
| `poll.redelivery-delay` | `2000` | first retry delay, doubled each time |
| `kafka.brokers` | `localhost:9092` | bootstrap servers |
| `kafka.topic.completed` | `todos.completed` | topic of completed items |
| `kafka.topic.open` | `todos.open` | topic of the others |
| `kafka.error-topic` | `todos.errors` | topic of failed polls |

To adapt it to your source, change `source.api.url`, the `$[*]` split, the
`$.id` key and the `$.completed` choice.

### Things worth knowing

- **The key header is `CamelKafkaKey`.** Camel 4 renamed the Kafka headers;
  `kafka.KEY` is ignored silently and the record goes out without a key.
- **`Accept-Encoding: gzip` is set on purpose.** Otherwise the HTTP client
  offers Brotli, which needs a native decoder the runtime may not have.
- **No OGNL in expressions.** `${body.length()}` or `${header.a.b}` need
  the `bean` language, which is not in the build.
- **A Kafka outage loses nothing while the error topic is on the same broker.**
  When the broker was stopped in a test, the items of a poll could reach neither the
  topic nor the error topic, and they were published by a later poll once the
  broker was back. With an error topic on another broker that stays up, they
  would be dead-lettered instead, and would have to be replayed from there.

### Deploying on RMIA Platform

Create the integration from this template, set `kafka.brokers` and the topic
names for each environment, and keep broker credentials in Secret Manager.

## How to use

Every RMIA template is used the same way. A repository is created from it, adapted, then deployed as an integration whose settings — properties, secrets, storage, replicas — are given per environment. Only the values differ, listed below.

### Create the project

1. In **Integration Fabric**, go to **Integrations**, create a repository and choose **Create routes from template**.
2. In **Template Selection**, search for *Scheduled HTTPS Poll to Kafka*, or filter on the **RMIA** source, and select it. **What's included** lists what it brings.
3. In **Repo Configuration**, name the repository after what it will do in your company — `ticket-status-poller`, not `timer-http-to-kafka` — then create. The Web IDE opens on it.
4. Adapt the routes to your systems if needed. The files and their roles are listed on the [Home](#how-it-works) page. Commit.

The repository is a copy, so later changes to the template do not reach it.

### Before the first deployment

- **Kafka topics** — the topics named by `kafka.topic.completed`, `kafka.topic.open`, `kafka.error-topic`, created on the cluster.
- **Network** — the systems the integration calls reachable from the environment, through a private link for a system inside the company network.

### Deploy it

1. In **Runtime Manager**, go to **Integrations**, choose **Create Integration**, set **Source mode** to **Git** and choose the repository, then a branch in development or a release in test and production.
2. Turn **Expose HTTP Endpoint** off — this integration answers no HTTP call except its health checks — then create.
3. Choose **Bind to environment**.
4. Under **Add Capability**, **Configuration**, add a property file holding the values of the table below for this environment.
5. In **Overview**, open the **Scaling** tab and set the replicas — one, because each replica would poll on its own.
6. Choose **Apply changes**. The environment builds the image from the repository and starts the integration.

A property changed later is applied when the integration restarts; with **Hot Reload** on, a change of the property file restarts it.

### Properties

The values in `application.properties` are defaults for running the project locally. In an environment, each is overridden by the property file of the integration, so write there only what differs.

| property | default | definition | explanation | how to change it |
|---|---|---|---|---|
| `poll.period` | `60000` | Milliseconds between two polls of the source. | A shorter period publishes changes sooner and calls the source more often. | Property file of the integration; the default suits most cases |
| `poll.delay` | `5000` | Milliseconds before the first poll after start-up. | Leaves time for the connections to open. | Property file of the integration; the default suits most cases |
| `poll.max-redeliveries` | `3` | Retries of a failed poll or publication. | After them, the item goes to the error topic. | Property file of the integration; the default suits most cases |
| `poll.redelivery-delay` | `2000` | Milliseconds before the first retry, doubled each time. | — | Property file of the integration; the default suits most cases |
| `source.api.url` | `https://jsonplaceholder.typicode.com/todos?_limit=10` | Address polled, query string included. | The answer must be a JSON array; the mapping reads `id`, `title` and `completed`. | Property file of the integration, one per environment |
| `kafka.brokers` | `localhost:9092` | Kafka bootstrap servers. | Comma-separated `host:port`. A secured cluster also needs `camel.component.kafka.security-protocol`, `sasl-mechanism` and `sasl-jaas-config` in the same property file, the JAAS configuration from a stored configuration. | Property file of the integration, one per environment |
| `kafka.topic.completed` | `todos.completed` | Topic of the items in the completed state. | Create it before the first deployment. | Property file of the integration, one per environment |
| `kafka.topic.open` | `todos.open` | Topic of the items in the open state. | Create it before the first deployment. | Property file of the integration, one per environment |
| `kafka.error-topic` | `todos.errors` | Topic of the items that could not be published. | On the same cluster, a Kafka outage loses nothing, since the items are published at a later poll. | Property file of the integration, one per environment |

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

The template turns a system that can only be asked — no webhook, no events — into a stream of events, each published once.

### Ticket status changes from an IT service desk (IT operations)

Operations wants an event each time an incident changes state, to page the on-call engineer and update dashboards. The service desk is a SaaS that offers a REST API but no outgoing webhooks on the plan the company has.

| Role | System | Hosting | Protocol |
|---|---|---|---|
| Source | Service desk REST API (ServiceNow, Jira Service Management…) | SaaS | HTTPS, JSON, basic auth or token |
| Target | Kafka topics `incidents.open`, `incidents.resolved` | Company cluster | Kafka |

- **Adapt** — `source.api.url` with a filter on recently updated tickets, the mapping of the state field, the topic names.
- **Why this template** — the idempotent consumer keeps a ticket polled ten times from being published ten times.

### Shipment tracking from carriers (logistics)

A logistics company follows parcels at several carriers. Each carrier offers a tracking API to poll; customers must be told when a parcel is delivered.

| Role | System | Hosting | Protocol |
|---|---|---|---|
| Source | Carrier tracking API | SaaS (carrier) | HTTPS, JSON, API key |
| Target | Kafka topic `shipments.delivered`, read by the notification service | Cloud | Kafka |

- **Adapt** — one integration per carrier, each with its URL and mapping; `poll.period` to the rate the carrier allows.

### Exchange rates for finance (finance)

Finance systems need the reference exchange rates of the day. The central bank publishes them on a public HTTPS endpoint, updated once a day.

| Role | System | Hosting | Protocol |
|---|---|---|---|
| Source | Central bank reference rates | Public endpoint | HTTPS, JSON or XML |
| Target | Kafka topic `fx.rates`, read by ERP and pricing | On-premise cluster | Kafka |

- **Adapt** — `poll.period` to an hour, the mapping to one record per currency, the key to the currency pair.

### When it does not fit

- If the source can call you, receive its webhooks with [`crm-webhook-to-kafka`](/projects/templates/crm-webhook-to-kafka) instead of polling.
- When the source is a database, capture its changes with [`cdc-postgres-to-kafka`](/projects/templates/cdc-postgres-to-kafka).
