---
title: "PostgreSQL Change Data Capture to Kafka"
sidebar_label: "PostgreSQL Change Data Capture to Kafka"
description: "PostgreSQL change data capture with Debezium, one Kafka topic per table, keyed by primary key; capture waits for Kafka rather than lose a change."
keywords: ["apache camel", "camel yaml dsl", "integration template", "cdc", "debezium", "postgresql", "kafka"]
---

PostgreSQL change data capture to Kafka with Debezium, without losing a change.

Template `cdc-postgres-to-kafka` of the [RMIA Template Reference](/projects/template-catalog), category **Events and messaging**. To start a repository from it, see [Create from a template](/projects/tasks/create-from-a-template).

## How it works

The changes of a database, as they are committed, become events other systems
can consume, without touching the application that writes to the database.
Debezium reads the PostgreSQL write-ahead log through a logical replication slot;
each change is published to the topic of its table, keyed by its primary key, so
that the changes of one row stay in order.

### Files

Under `src/main/resources`, one file per route, error handling configuration and REST contract, all loaded by `camel.main.routes-include-pattern = classpath:routes/*.camel.yaml`.

| file | what it holds |
|---|---|
| `routes/configuration-change-failures.camel.yaml` | error handling `change-failures`: Kafka being unreachable holds capture back until it answers again, so that no change is lost; a change that cannot be turned into an event is retri... |
| `routes/route-capture-changes.camel.yaml` | route `capture-changes`: Reads every insert, update and delete of the chosen tables from the PostgreSQL write-ahead log, and publishes each as an event on the topic of its ... |
| `routes/route-change-event.camel.yaml` | route `change-event`: Turns one captured change into an event keyed by the row's primary key, and publishes it. |
| `application.properties` | configuration, every value overridable per environment |

### Error handling

| what happens | what the route does |
|---|---|
| Kafka unreachable | the publication is retried in place, for as long as it takes (delay doubling up to `cdc.max-redelivery-delay`); capture waits; nothing is lost |
| a change cannot be turned into an event | retried `cdc.max-redeliveries` times, then sent as it is to `kafka.error-topic` |
| the application stops | Debezium resumes from the offset file at the next start, without a new snapshot |

Kafka failures are never dead-lettered because Debezium moves its position once the
route returns, whatever happened. A change sent to an error topic on the same
unreachable broker, or given up after a few retries, would be skipped for good.
This was tested by stopping Kafka for 90 s while a row was inserted. The change
was retried 13 times and published once Kafka was back.

### Preparing the database

```sql
alter system set wal_level = logical;     -- restart PostgreSQL afterwards
create role cdc with login replication password '...';
grant select on public.customers, public.orders to cdc;
alter table public.customers replica identity full;   -- deletes then carry the whole row
```

Without `replica identity full`, a delete carries only the primary key. The
publication is created by Debezium for the listed tables
(`publicationAutocreateMode: filtered`); the role needs the right to create it,
or a DBA creates it beforehand.

### Configuration

| property | default | what it is |
|---|---|---|
| `cdc.name` | `shop` | name of the Debezium engine |
| `cdc.database.host` / `port` / `name` / `user` | `localhost` / `5432` / `shop` / `cdc` | source database |
| `cdc.database.password` | `${CDC_DB_PASSWORD}` | from the environment |
| `cdc.tables` | `public.customers,public.orders` | tables captured |
| `cdc.topic-prefix` | `shop` | topics are `<prefix>.<schema>.<table>` |
| `cdc.slot` / `cdc.publication` | `camel_cdc` | replication slot and publication |
| `cdc.snapshot-mode` | `initial` | read the existing rows first |
| `cdc.offset-file` | `/deployments/data/cdc-offsets.dat` | must be on a persistent volume |
| `kafka.error-topic` | `shop.changes.errors` | changes that could not be converted |
| `kafka.max-block-ms`, `request-timeout-ms`, `delivery-timeout-ms` | `60000`, `30000`, `120000` | how long one publication waits before it is retried |

### Things worth knowing

- A replication slot keeps the log until it is read, so an integration stopped for
  days makes the database keep its WAL. Monitor `pg_replication_slots`.
- Delete the slot (`pg_drop_replication_slot`) when the integration is removed.
- The offset file must survive a restart, or the next start takes a new snapshot.

### Deploying on RMIA Platform

Create the integration from this template, mount a persistent volume at the
directory of `cdc.offset-file` (Storages in Runtime Manager), keep the database
password in Secret Manager as `CDC_DB_PASSWORD`, and run a single replica, because two
engines on the same slot would compete for it.

## How to use

Every RMIA template is used the same way. A repository is created from it, adapted, then deployed as an integration whose settings — properties, secrets, storage, replicas — are given per environment. Only the values differ, listed below.

### Create the project

1. In **Integration Fabric**, go to **Integrations**, create a repository and choose **Create routes from template**.
2. In **Template Selection**, search for *PostgreSQL Change Data Capture to Kafka*, or filter on the **RMIA** source, and select it. **What's included** lists what it brings.
3. In **Repo Configuration**, name the repository after what it will do in your company — `erp-orders-cdc`, not `cdc-postgres-to-kafka` — then create. The Web IDE opens on it.
4. Adapt the routes to your systems if needed. The files and their roles are listed on the [Home](#how-it-works) page. Commit.

The repository is a copy, so later changes to the template do not reach it.

### Before the first deployment

- **Secrets** — a stored configuration in Secret Manager holding `CDC_DB_PASSWORD`, available in the environment.
- **Storage** — a volume for the directory of `cdc.offset-file`, persistent.
- **Database** — the source database prepared for logical replication (see the Home page).
- **Network** — the systems the integration calls reachable from the environment, through a private link for a system inside the company network.

### Deploy it

1. In **Runtime Manager**, go to **Integrations**, choose **Create Integration**, set **Source mode** to **Git** and choose the repository, then a branch in development or a release in test and production.
2. Turn **Expose HTTP Endpoint** off — this integration answers no HTTP call except its health checks — then create.
3. Choose **Bind to environment**.
4. Under **Add Capability**, **Configuration**, add a property file holding the values of the table below for this environment.
5. Under **Add Capability**, **Environment**, add one line per secret, read from the stored configuration — `CDC_DB_PASSWORD=secret:<configuration>/<key>`.
6. Under **Add Capability**, **Volumes**, mount the volume at the directory of `cdc.offset-file`.
7. In **Overview**, open the **Scaling** tab and set the replicas — one, because two engines would compete for the slot.
8. Choose **Apply changes**. The environment builds the image from the repository and starts the integration.

A property changed later is applied when the integration restarts; with **Hot Reload** on, a change of the property file restarts it.

### Properties

The values in `application.properties` are defaults for running the project locally. In an environment, each is overridden by the property file of the integration, so write there only what differs.

| property | default | definition | explanation | how to change it |
|---|---|---|---|---|
| `cdc.name` | `shop` | Name of the Debezium engine. | Shown in its logs and metrics. | Property file of the integration, one per environment |
| `cdc.database.host` | `localhost` | Host of the source database. | — | Property file of the integration, one per environment |
| `cdc.database.port` | `5432` | Port of the source database. | — | Property file of the integration, one per environment |
| `cdc.database.name` | `shop` | Source database. | — | Property file of the integration, one per environment |
| `cdc.database.user` | `cdc` | Replication user. | A role with `replication` and `select` on the tables captured. | Property file of the integration, one per environment |
| `cdc.database.password` | `${CDC_DB_PASSWORD:}` | Password of the replication user. | Read from the environment, never written in the file. | Stored configuration in Secret Manager, given to the integration as the environment variable `CDC_DB_PASSWORD` |
| `cdc.topic-prefix` | `shop` | First part of the topic names. | Topics are `<prefix>.<schema>.<table>`; create them before the first deployment. | Property file of the integration, one per environment |
| `cdc.tables` | `public.customers,public.orders` | Tables captured, as `schema.table`, comma-separated. | A table added later is captured from that moment on, without its existing rows. | Property file of the integration, one per environment |
| `cdc.slot` | `camel_cdc` | Logical replication slot. | One slot per integration, because two integrations on the same slot compete for its changes. | Property file of the integration, one per environment |
| `cdc.publication` | `camel_cdc` | PostgreSQL publication. | Created by Debezium for the tables listed, or beforehand by a DBA. | Property file of the integration, one per environment |
| `cdc.snapshot-mode` | `initial` | What happens at the first start. | `initial` publishes the existing rows first, as `snapshot`; `never` starts from the changes made from then on. | Property file of the integration; the default suits most cases |
| `cdc.offset-file` | `/deployments/data/cdc-offsets.dat` | Where the position in the log is kept. | On a persistent volume. Without it, each restart takes a new snapshot. | Property file of the integration, one per environment |
| `cdc.max-redeliveries` | `3` | Retries of a change that cannot be turned into an event. | After them, the change goes to `kafka.error-topic`. Kafka failures are retried without end. | Property file of the integration; the default suits most cases |
| `cdc.redelivery-delay` | `1000` | Milliseconds before the first retry, doubled each time. | — | Property file of the integration; the default suits most cases |
| `cdc.max-redelivery-delay` | `60000` | Longest delay between two retries. | Also the longest wait between two attempts while Kafka is down. | Property file of the integration; the default suits most cases |
| `kafka.brokers` | `localhost:9092` | Kafka bootstrap servers. | Comma-separated `host:port`. A secured cluster also needs `camel.component.kafka.security-protocol`, `sasl-mechanism` and `sasl-jaas-config` in the same property file, the JAAS configuration from a stored configuration. | Property file of the integration, one per environment |
| `kafka.error-topic` | `shop.changes.errors` | Topic of the changes that could not be converted. | — | Property file of the integration, one per environment |
| `kafka.max-block-ms` | `60000` | Milliseconds a publication waits for Kafka metadata. | With the two below, how long one attempt lasts before it is retried. | Property file of the integration; the default suits most cases |
| `kafka.request-timeout-ms` | `30000` | Milliseconds a request waits for the broker. | — | Property file of the integration; the default suits most cases |
| `kafka.delivery-timeout-ms` | `120000` | Milliseconds a record may take to be delivered, retries included. | At least `request-timeout-ms` plus the linger time. | Property file of the integration; the default suits most cases |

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

The template makes a database announce its changes, without touching the application that writes to it — often an application that cannot be changed.

### Orders of a home-grown ERP (distribution)

A distributor runs an ERP built in-house fifteen years ago on PostgreSQL. Nobody wants to change its code, but the new e-commerce and analytics systems need its orders as they happen.

| Role | System | Hosting | Protocol |
|---|---|---|---|
| Source | ERP database | On-premise, legacy application | PostgreSQL logical replication |
| Target | Kafka `erp.public.orders`, `erp.public.order_lines` | Company cluster | Kafka |

- **Adapt** — `cdc.tables`, the topic prefix, the replication role created by the DBA; the database reached through a private link.
- **Why this template** — no polling query on the ERP's tables, no trigger to add, no change lost when Kafka is down.

### Search index kept up to date (e-commerce)

The product catalogue lives in PostgreSQL. The search engine must reflect a price or stock change within seconds.

| Role | System | Hosting | Protocol |
|---|---|---|---|
| Source | Catalogue database | Managed PostgreSQL (with logical replication enabled) | logical replication |
| Target | Kafka, read by the indexer | Cloud | Kafka |

- **Adapt** — the tables `products`, `prices`, `stock`; `replica identity full` so that deletes carry the product.

### Audit trail of customer data (insurance, banking)

Compliance requires a record of every change to customer data, with its before and after state, kept outside the application.

| Role | System | Hosting | Protocol |
|---|---|---|---|
| Source | Customer database | On-premise | logical replication |
| Target | Kafka topic with long retention, archived to object storage | On-premise cluster | Kafka |

- **Adapt** — the event keeps the row before and after; retention of the topics set by compliance.

### When it does not fit

- The database is not PostgreSQL. Debezium has connectors for MySQL, SQL Server, Oracle and others, used the same way with another component.
- When logical replication cannot be enabled (some managed offers, no DBA agreement), poll with an incremental query as [`contacts-db-to-crm`](/projects/templates/contacts-db-to-crm) does.
