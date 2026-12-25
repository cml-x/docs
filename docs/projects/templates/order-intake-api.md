---
title: "Order Intake API with Transactional Outbox"
sidebar_label: "Order Intake API with Transactional Outbox"
description: "Contract-first order API with JSON Schema validation, Idempotency-Key, order and event stored in one statement, transactional outbox relayed to Kafka."
keywords: ["apache camel", "camel yaml dsl", "integration template", "api", "openapi", "idempotency", "outbox", "kafka", "postgresql"]
---

Contract-first order API with idempotency keys and a transactional outbox.

Template `order-intake-api` of the [RMIA Template Reference](/projects/template-catalog), category **APIs**. To start a repository from it, see [Create from a template](/projects/tasks/create-from-a-template).

## How it works

An order API that a client can call again safely, whose events can neither be
lost nor sent for an order that was not stored. The contract is an OpenAPI file;
the order is validated against a JSON Schema; the order and its event are
written by one SQL statement; a relay publishes the events to Kafka.

### Files

Under `src/main/resources`, one file per route, error handling configuration and REST contract, all loaded by `camel.main.routes-include-pattern = classpath:routes/*.camel.yaml`.

| file | what it holds |
|---|---|
| `routes/orders-api.camel.yaml` | REST contract, read from `api/orders-api.yaml` |
| `routes/route-create-order.camel.yaml` | route `create-order`: Validates the order against its schema and stores it with its event in one statement; a retry with the same Idempotency-Key gets the first answer a... |
| `routes/route-get-order.camel.yaml` | route `get-order`: Gives back one stored order. |
| `routes/route-outbox-relay.camel.yaml` | route `outbox-relay`: Publishes the events stored with the orders, oldest first. |
| `schema/order.schema.json` | JSON Schema the input is validated against |
| `api/orders-api.yaml` | OpenAPI contract |
| `db/migration/V1__orders_and_outbox.sql` | Flyway migration, run at start-up |
| `application.properties` | configuration, every value overridable per environment |

### Error handling

| what happens | what the caller gets / what the route does |
|---|---|
| no `Idempotency-Key` | 400 `order.invalid` |
| body does not follow the schema | 400, with each schema error in `detail` |
| same key, same body (a retry) | 200, the orderId of the first call; nothing stored twice |
| same key, another body | 422 `idempotency_key.reused` |
| unknown order, or an id that is not a UUID | 404 |
| Kafka down | the order is still taken (201); its event waits in the outbox and is published when Kafka answers |

#### Why an outbox

Writing the order and then publishing to Kafka leaves two windows. Either the order is
stored and the event lost when Kafka fails, or the event is sent for an order whose
transaction then failed. Here the event is a row of the same statement as the
order, so both exist or neither does. The relay publishes it afterwards and marks it
published only once Kafka has taken it. Delivery is at least once. A crash
between the publication and the mark sends the event again, so consumers should
use the `orderId` key to recognise it.

### Configuration

| property | default | what it is |
|---|---|---|
| `quarkus.datasource.jdbc.url` | `jdbc:postgresql://localhost:5432/orders` | database; the tables are created by Flyway |
| `quarkus.datasource.username` / `password` | `orders` / `${DB_PASSWORD}` | credentials |
| `kafka.brokers` | `localhost:9092` | bootstrap servers |
| `kafka.topic` | `orders.created` | topic of the order events |
| `outbox.poll-delay` | `2000` | ms between two reads of the outbox |

### Things worth knowing

- The validation messages come from the JSON Schema library in the JVM's
  language; set `-Duser.language=en` for English messages.
- An in-memory broker that restarts loses its producer state, and a running
  producer then gets `UNKNOWN_PRODUCER_ID` until it is restarted; a persistent
  broker does not have that problem.

### Deploying on RMIA Platform

Create the integration from this template, give it a PostgreSQL database
(password in Secret Manager as `DB_PASSWORD`), set the brokers, and publish the
API on a gateway in API Manager with the contract in `api/orders-api.yaml`.

## How to use

Every RMIA template is used the same way. A repository is created from it, adapted, then deployed as an integration whose settings — properties, secrets, storage, replicas — are given per environment. Only the values differ, listed below.

### Create the project

1. In **Integration Fabric**, go to **Integrations**, create a repository and choose **Create routes from template**.
2. In **Template Selection**, search for *Order Intake API with Transactional Outbox*, or filter on the **RMIA** source, and select it. **What's included** lists what it brings.
3. In **Repo Configuration**, name the repository after what it will do in your company — `b2b-orders-api`, not `order-intake-api` — then create. The Web IDE opens on it.
4. Adapt the routes to your systems if needed. The files and their roles are listed on the [Home](#how-it-works) page. Commit.

The repository is a copy, so later changes to the template do not reach it.

### Before the first deployment

- **Secrets** — a stored configuration in Secret Manager holding `DB_PASSWORD`, available in the environment.
- **Kafka topics** — the topics named by `kafka.topic`, created on the cluster.
- **Network** — the systems the integration calls reachable from the environment, through a private link for a system inside the company network.

### Deploy it

1. In **Runtime Manager**, go to **Integrations**, choose **Create Integration**, set **Source mode** to **Git** and choose the repository, then a branch in development or a release in test and production.
2. Keep **Expose HTTP Endpoint** on, then create.
3. Choose **Bind to environment**.
4. Under **Add Capability**, **Configuration**, add a property file holding the values of the table below for this environment.
5. Under **Add Capability**, **Environment**, add one line per secret, read from the stored configuration — `DB_PASSWORD=secret:<configuration>/<key>`.
6. In **Overview**, open the **Scaling** tab and set the replicas — one, or more if consumers accept the rare duplicate event.
7. Choose **Apply changes**. The environment builds the image from the repository and starts the integration.
8. To call it from outside the environment, publish it on a gateway in **API Manager**.

A property changed later is applied when the integration restarts; with **Hot Reload** on, a change of the property file restarts it.

### Properties

The values in `application.properties` are defaults for running the project locally. In an environment, each is overridden by the property file of the integration, so write there only what differs.

| property | default | definition | explanation | how to change it |
|---|---|---|---|---|
| `quarkus.datasource.jdbc.url` | `jdbc:postgresql://localhost:5432/orders` | JDBC address of the database. | `jdbc:postgresql://<host>:<port>/<database>`; add `?sslmode=require` for a database that requires TLS. | Property file of the integration, one per environment |
| `quarkus.datasource.username` | `orders` | Database user. | The user needs the rights the migrations and the queries use, enough to create the tables once, then read and write them. | Property file of the integration, one per environment |
| `quarkus.datasource.password` | `${DB_PASSWORD:}` | Password of the database user. | Read from the environment, never written in the file. | Stored configuration in Secret Manager, given to the integration as the environment variable `DB_PASSWORD` |
| `quarkus.flyway.migrate-at-start` | `true` | Applies the migrations of `db/migration` at start-up. | Creates the tables the routes use, and upgrades them when a new migration is added. Set it to `false` only when a DBA applies the migrations. | Property file of the integration; the default suits most cases |
| `kafka.brokers` | `localhost:9092` | Kafka bootstrap servers. | Comma-separated `host:port`. A secured cluster also needs `camel.component.kafka.security-protocol`, `sasl-mechanism` and `sasl-jaas-config` in the same property file, the JAAS configuration from a stored configuration. | Property file of the integration, one per environment |
| `kafka.topic` | `orders.created` | Topic of the order events. | Create it before the first deployment; records are keyed by `orderId`. | Property file of the integration, one per environment |
| `outbox.poll-delay` | `2000` | Milliseconds between two reads of the outbox. | The longest an event waits before it is published while Kafka is up. | Property file of the integration; the default suits most cases |

#### Properties of the project

Kept as they are; listed so that their role is known.

| property | value | definition | explanation |
|---|---|---|---|
| `camel.main.routes-include-pattern` | `classpath:routes/*.camel.yaml` | Files Camel loads as routes. | Every `routes/*.camel.yaml` file is loaded; a route written elsewhere is ignored. |
| `camel.rest.component` | `platform-http` | HTTP server the REST DSL runs on. | `platform-http` is the server of the runtime, the one the platform exposes. |
| `quarkus.http.port` | `8080` | Port the integration listens on. | The platform routes the traffic of the integration to this port. |
| `quarkus.datasource.db-kind` | `postgresql` | Kind of database. | The driver and the migrations are written for PostgreSQL. |
| `quarkus.datasource.devservices.enabled` | `false` | Stops Quarkus from starting a database container of its own in dev mode. | The integration always uses the database it is given. |
| `quarkus.kafka.devservices.enabled` | `false` | Stops Quarkus from starting a Kafka container of its own in dev mode. | The integration always uses the brokers it is given. |
| `quarkus.otel.metrics.enabled` | `true` | Exports the metrics through OpenTelemetry. | RMIA Observe reads the route and JVM metrics from there. |

### Changing more than a value

- **A system, a path, a mapping** — change the route or the mapping file in the repository, commit, and apply a new build, because a property changes a value and leaves the flow as it is.
- **A property of your own** — add it to `application.properties` with a default, read it as `{{name}}` in a route, and set it per environment like the others.
- **A Camel component option** — any `camel.component.<component>.<option>` written in the property file configures that component, without changing the routes.
- **The error handling** — in the `configuration-*.camel.yaml` files, which set the exceptions retried, their number and delay, and where a message goes after them.

## Enterprise use cases

The template takes in requests that must be recorded exactly once, even when the client sends them again, and announces each to the rest of the company without ever announcing one that was not stored.

### B2B order API for distributors (wholesale, industrial supplies)

Distributors' purchasing systems send orders directly, machine to machine. Their networks are unreliable, so they send again when they get no answer.

| Role | System | Hosting | Protocol |
|---|---|---|---|
| Caller | Distributor's ERP or e-procurement | Partner, SaaS or on-premise | HTTPS, JSON, OAuth 2 client credentials through the gateway |
| Store | Orders database | Managed PostgreSQL | JDBC |
| Events | Kafka `orders.created`, read by billing and logistics | Company cluster | Kafka |

- **Adapt** — the OpenAPI contract and the JSON Schema to the order format; the partner's purchase order number as the `Idempotency-Key`.
- **Why this template** — a retried call gets the first answer; billing never sees an order that was rolled back.

### Appointment booking for a healthcare network (healthcare)

Patients book through an app and a call centre tool. A booking must not be taken twice, and the scheduling, reminder and billing systems must all hear of it.

| Role | System | Hosting | Protocol |
|---|---|---|---|
| Caller | Patient app, call centre tool | Cloud | HTTPS, JSON |
| Store | Bookings database | PostgreSQL in a certified hosting | JDBC, TLS |
| Events | Kafka `appointments.booked` | Cloud | Kafka |

- **Adapt** — the schema to the booking; the database in a health-data certified hosting.

### Payment instructions from internal applications (banking)

Internal applications submit payment instructions to the payment hub. A duplicate payment is the worst outcome.

| Role | System | Hosting | Protocol |
|---|---|---|---|
| Caller | Internal applications | On-premise | HTTPS inside the network |
| Store | Payment hub database | On-premise PostgreSQL | JDBC |
| Events | Kafka `payments.instructed`, read by the payment engine | On-premise cluster | Kafka |

- **Adapt** — the instruction identifier as the key; one replica, so that events keep their order.

### When it does not fit

- If the request must be answered with data from other systems, see [`rest-to-https`](/projects/templates/rest-to-https).
- When nothing needs to be stored by the integration, publish directly, as [`crm-webhook-to-kafka`](/projects/templates/crm-webhook-to-kafka) does.
