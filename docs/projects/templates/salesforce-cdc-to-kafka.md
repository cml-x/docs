---
title: "Salesforce Change Data Capture to Kafka"
sidebar_label: "Salesforce Change Data Capture to Kafka"
description: "Salesforce Change Data Capture over the Pub/Sub API to Kafka, with one record per changed record, one topic per object, replay id kept across restarts."
keywords: ["apache camel", "camel yaml dsl", "integration template", "salesforce", "cdc", "pubsub-api", "kafka", "crm"]
---

Salesforce Change Data Capture to Kafka over the Pub/Sub API with one record per change and the replay id kept across restarts.

Template `salesforce-cdc-to-kafka` of the [RMIA Template Reference](/projects/template-catalog), category **Salesforce**. To start a repository from it, see [Create from a template](/projects/tasks/create-from-a-template).

## How it works

Systems outside Salesforce need to know when an account, a contact or an
opportunity changes, as it happens, without polling the Salesforce API. Change
Data Capture publishes those changes; the Pub/Sub API streams them over gRPC.
The integration subscribes, turns each change event into one record per changed
Salesforce record, publishes it to the topic of its object, and keeps the replay
id of the last event published, so that a restart neither loses nor republishes
a day of changes.

`salesforce:pubSubSubscribe:{{salesforce.channel}}` (replay preset and id from
the saved position) → JSONata `mapping/change-event.jsonata` → `split`, one
record per id of `recordIds` → `kafka:salesforce.<Object>`, key = record id →
replay id written to `replay.properties` on the volume.

### Files

Under `src/main/resources`, one file per route, error handling configuration and REST contract, all loaded by `camel.main.routes-include-pattern = classpath:routes/*.camel.yaml`.

| file | what it holds |
|---|---|
| `routes/configuration-change-failures.camel.yaml` | error handling `change-failures`: Kafka unreachable holds the subscription back until it answers again, so that no change is lost; an event that cannot be read goes to the error top... |
| `routes/route-change-event.camel.yaml` | route `change-event`: Turns one change event into one record per changed Salesforce record, published to the topic of its object and keyed by the record id, then keeps t... |
| `routes/route-keep-position.camel.yaml` | route `keep-position`: Writes the replay id of the last event published into a property file on the volume, read at start-up, so that the subscription resumes after it in... |
| `routes/route-subscribe-changes.camel.yaml` | route `subscribe-changes`: Subscribes to the Change Data Capture events of Salesforce through the Pub/Sub API, from the last event published when the integration has one, oth... |
| `mapping/change-event.jsonata` | JSONata mapping |
| `application.properties` | configuration, every value overridable per environment |

### What is published

```json
{"object":"Account","recordId":"001Hn00001ABCDEFGH","operation":"update","gap":false,
 "changedFields":["0x400002"],"commitTimestamp":"2026-11-26T13:35:00.000Z","commitUser":"005Hn00000AbCdEFGH",
 "transactionKey":"00057a2b-…","sequence":1,
 "fields":{"Industry":"Manufacturing","LastModifiedDate":1795700100000,"Name":"Firefly Industries SA"}}
```

with the headers `sf-replay-id` and `sf-change-type`. One event can carry
several records changed in the same transaction (`recordIds`); each becomes its
own record. `fields` holds the fields that are not null in the event, which for an
update are the fields that changed. `changedFields` comes as the Pub/Sub API gives
it, as a bitmap to decode with the event schema when the list of names is
needed.

`gap: true` marks a gap event (`GAP_CREATE`, `GAP_UPDATE`…, `GAP_OVERFLOW`), where
Salesforce could not produce the change itself and the event has no fields. A
consumer reads the record again through the REST API.

### Where the subscription resumes

| situation | the subscription starts from |
|---|---|
| first start, no saved position | `LATEST`: the changes made from then on |
| restart | `CUSTOM`, the replay id of the last event published, read from `replay.properties` |

The position file is read through Camel's properties component
(`camel.component.properties.location`, missing file ignored), and the default
`LATEST` is written in the route itself, so that a saved position always wins.
Salesforce keeps change events for 72 hours, so an integration stopped longer
cannot resume after its position; `fallbackToLatestReplayId` would resume from
the latest, accepting the loss.

### Error handling

| what happens | what the integration does |
|---|---|
| Kafka unreachable | the publication is retried for as long as it takes, delay doubling up to `kafka.max-redelivery-delay`; the position does not move, nothing is lost |
| an event that cannot be read (no `ChangeEventHeader`) | sent as it came to `kafka.error-topic`, with `x-rejection-reason` |
| the position cannot be written | logged `position.not_written`; the next event writes it again |

### What was tested, and what was not

Salesforce itself could not be reached from the test environment. The tests ran
against WireMock and the local broker and covered the OAuth client credentials login, the
mapping of update, create (two records), gap and malformed events, the
publication per object, the position written then read back at restart
(`CUSTOM` and the replay id), and Kafka paused then released with the event
published once and the position moved only then. The gRPC
subscription of the Pub/Sub API was not tested, nor was the exact JSON Salesforce sends — the
sample events follow the CDC documentation. Test against a Developer Edition
org, with CDC enabled on the objects, before production.

### Deploying on RMIA Platform

See [How to use](#how-to-use). Mount a persistent volume at
`salesforce.position-dir`, and run a single replica. Two subscriptions would
publish every change twice.

## How to use

Every RMIA template is used the same way. A repository is created from it, adapted, then deployed as an integration whose settings — properties, secrets, storage, replicas — are given per environment. Only the values differ, listed below.

### Create the project

1. In **Integration Fabric**, go to **Integrations**, create a repository and choose **Create routes from template**.
2. In **Template Selection**, search for *Salesforce Change Data Capture to Kafka*, or filter on the **RMIA** source, and select it. **What's included** lists what it brings.
3. In **Repo Configuration**, name the repository after what it will do in your company — `salesforce-account-events`, not `salesforce-cdc-to-kafka` — then create. The Web IDE opens on it.
4. Adapt the routes to your systems if needed. The files and their roles are listed on the [Home](#how-it-works) page. Commit.

The repository is a copy, so later changes to the template do not reach it.

### Before the first deployment

- **Secrets** — a stored configuration in Secret Manager holding `SF_CLIENT_ID`, `SF_CLIENT_SECRET`, available in the environment.
- **Storage** — a volume for `salesforce.position-dir`, persistent.
- **Salesforce** — Change Data Capture enabled on the objects (Setup, Change Data Capture); a connected app with the client credentials flow and a run-as user allowed to read them; outbound access to `api.pubsub.salesforce.com:7443`.
- **Kafka topics** — one per object, `<kafka.topic-prefix>.<Object>`, and `kafka.error-topic`.
- **Network** — the systems the integration calls reachable from the environment, through a private link for a system inside the company network.

### Deploy it

1. In **Runtime Manager**, go to **Integrations**, choose **Create Integration**, set **Source mode** to **Git** and choose the repository, then a branch in development or a release in test and production.
2. Turn **Expose HTTP Endpoint** off — this integration answers no HTTP call except its health checks — then create.
3. Choose **Bind to environment**.
4. Under **Add Capability**, **Configuration**, add a property file holding the values of the table below for this environment.
5. Under **Add Capability**, **Environment**, add one line per secret, read from the stored configuration — `SF_CLIENT_ID=secret:<configuration>/<key>`, `SF_CLIENT_SECRET=secret:<configuration>/<key>`.
6. Under **Add Capability**, **Volumes**, mount the volume at `salesforce.position-dir`.
7. In **Overview**, open the **Scaling** tab and set the replicas — one, because two subscriptions would publish every change twice.
8. Choose **Apply changes**. The environment builds the image from the repository and starts the integration.

A property changed later is applied when the integration restarts; with **Hot Reload** on, a change of the property file restarts it.

### Properties

The values in `application.properties` are defaults for running the project locally. In an environment, each is overridden by the property file of the integration, so write there only what differs.

| property | default | definition | explanation | how to change it |
|---|---|---|---|---|
| `camel.component.salesforce.login-url` | `https://mycompany.my.salesforce.com` | Address the integration logs in at. | The My Domain URL of the org (`https://<domain>.my.salesforce.com`), which the client credentials flow requires; for a sandbox, its own My Domain URL. | Property file of the integration, one per environment |
| `camel.component.salesforce.client-id` | `${SF_CLIENT_ID:}` | Consumer key of the connected app. | Read from the environment, never written in the file. | Stored configuration in Secret Manager, given to the integration as the environment variable `SF_CLIENT_ID` |
| `camel.component.salesforce.client-secret` | `${SF_CLIENT_SECRET:}` | Consumer secret of the connected app. | Read from the environment, never written in the file. | Stored configuration in Secret Manager, given to the integration as the environment variable `SF_CLIENT_SECRET` |
| `camel.component.salesforce.api-version` | `62.0` | Salesforce API version used. | Change it when the org and the Camel component both support a newer one. | Property file of the integration; the default suits most cases |
| `salesforce.subscribe` | `true` | Starts the subscription. | `false` starts the integration without subscribing, to check its configuration. | Property file of the integration, one per environment |
| `salesforce.channel` | `/data/ChangeEvents` | Channel subscribed to. | `/data/ChangeEvents` for every object enabled for CDC, `/data/AccountChangeEvent` for one object, or a custom channel such as `/data/Integration__chn`. | Property file of the integration, one per environment |
| `salesforce.batch-size` | `100` | Events asked for at a time from the Pub/Sub API. | — | Property file of the integration; the default suits most cases |
| `salesforce.position-dir` | `/deployments/data/salesforce` | Directory of the file where the replay position is kept. | On a persistent volume. Without it, each restart starts from the latest event and misses what happened while it was stopped. | Property file of the integration, one per environment |
| `kafka.brokers` | `localhost:9092` | Kafka bootstrap servers. | Comma-separated `host:port`. A secured cluster also needs `camel.component.kafka.security-protocol`, `sasl-mechanism` and `sasl-jaas-config` in the same property file, the JAAS configuration from a stored configuration. | Property file of the integration, one per environment |
| `kafka.topic-prefix` | `salesforce` | First part of the topic names. | Topics are `<prefix>.<Object>`, such as `salesforce.Account`; create them before the first deployment. | Property file of the integration, one per environment |
| `kafka.error-topic` | `salesforce.changes.unreadable` | Topic of the events that could not be read. | — | Property file of the integration, one per environment |
| `kafka.max-block-ms` | `60000` | Milliseconds a publication waits for Kafka metadata. | With the two below, how long one attempt lasts before it is retried. | Property file of the integration; the default suits most cases |
| `kafka.request-timeout-ms` | `30000` | Milliseconds a request waits for the broker. | — | Property file of the integration; the default suits most cases |
| `kafka.delivery-timeout-ms` | `120000` | Milliseconds a record may take to be delivered, retries included. | — | Property file of the integration; the default suits most cases |
| `kafka.redelivery-delay` | `1000` | Milliseconds before the first retry while Kafka is down, doubled each time. | Kafka failures are retried without end while the subscription waits. | Property file of the integration; the default suits most cases |
| `kafka.max-redelivery-delay` | `60000` | Longest wait between two attempts while Kafka is down. | — | Property file of the integration; the default suits most cases |

#### Properties of the project

Kept as they are; listed so that their role is known.

| property | value | definition | explanation |
|---|---|---|---|
| `camel.main.routes-include-pattern` | `classpath:routes/*.camel.yaml` | Files Camel loads as routes. | Every `routes/*.camel.yaml` file is loaded; a route written elsewhere is ignored. |
| `quarkus.otel.metrics.enabled` | `true` | Exports the metrics through OpenTelemetry. | RMIA Observe reads the route and JVM metrics from there. |
| `quarkus.kafka.devservices.enabled` | `false` | Stops Quarkus from starting a Kafka container of its own in dev mode. | The integration always uses the brokers it is given. |
| `camel.component.properties.location` | `file:/deployments/data/salesforce/replay.properties` | Extra property file Camel reads at start-up. | The file where the integration writes its replay position; keep it on the same volume as `salesforce.position-dir`. |
| `camel.component.properties.ignore-missing-location` | `true` | Starts even when that file does not exist yet. | At the first start there is no position, so the subscription starts from the latest event. |
| `camel.component.salesforce.authentication-type` | `CLIENT_CREDENTIALS` | OAuth flow used to log in to Salesforce. | `CLIENT_CREDENTIALS`: a connected app with the client credentials flow enabled and a run-as user. `JWT` needs a keystore instead of a secret. |

### Changing more than a value

- **A system, a path, a mapping** — change the route or the mapping file in the repository, commit, and apply a new build, because a property changes a value and leaves the flow as it is.
- **A property of your own** — add it to `application.properties` with a default, read it as `{{name}}` in a route, and set it per environment like the others.
- **A Camel component option** — any `camel.component.<component>.<option>` written in the property file configures that component, without changing the routes.
- **The error handling** — in the `configuration-*.camel.yaml` files, which set the exceptions retried, their number and delay, and where a message goes after them.

## Enterprise use cases

The template makes Salesforce a source of events for the rest of the company,
without polling its API.

### Customer master data for the ERP and the data platform (B2B, manufacturing)

Sales maintains accounts and contacts in Salesforce. The ERP, the billing system
and the data warehouse need each change within seconds.

| Role | System | Hosting | Protocol |
|---|---|---|---|
| Source | Salesforce Sales Cloud, CDC on Account and Contact | SaaS | Pub/Sub API, gRPC, OAuth client credentials |
| Target | Kafka `salesforce.Account`, `salesforce.Contact` | Company cluster | Kafka |

- **Adapt** — a custom channel with the objects and a filter on the fields that
  matter, to stay within the CDC allocations.
- **Why this template** — a restart resumes after the last change published;
  an outage of Kafka holds the subscription instead of losing changes.

### Opportunities won to the quote-to-cash process (software, services)

A won opportunity starts provisioning, billing and onboarding.

| Role | System | Hosting | Protocol |
|---|---|---|---|
| Source | Salesforce, CDC on Opportunity | SaaS | Pub/Sub API |
| Target | Kafka `salesforce.Opportunity`, read by [`deal-won-to-erp`](/projects/templates/deal-won-to-erp)-style flows | Cloud | Kafka |

- **Adapt** — consumers filter on `fields.StageName`; gap events trigger a read
  of the opportunity through the REST API.

### Service cases to the field service and the on-premise ticketing (utilities)

Cases opened in Service Cloud must reach the dispatch system that runs on
premise.

| Role | System | Hosting | Protocol |
|---|---|---|---|
| Source | Salesforce Service Cloud, CDC on Case | SaaS | Pub/Sub API |
| Target | Kafka, read by the dispatch connector | On-premise cluster, reached through a private link | Kafka |

- **Adapt** — outbound access to `api.pubsub.salesforce.com:7443` from the
  environment; the topic retention to the dispatch system's maintenance windows.

### When it does not fit

- To push changes to Salesforce instead of reading them from it, see
  [`erp-to-salesforce-bulk-upsert`](/projects/templates/erp-to-salesforce-bulk-upsert).
- When the objects are not enabled for CDC, or the edition has no CDC, poll with a
  SOQL query on `LastModifiedDate`, as [`timer-http-to-kafka`](/projects/templates/timer-http-to-kafka) polls a source.
