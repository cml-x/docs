---
title: "Kafka Events to Snowflake, Micro-Batches"
sidebar_label: "Kafka Events to Snowflake, Micro-Batches"
description: "Kafka events loaded into Snowflake by micro-batches, with JDBC batch into staging, MERGE on the last version, offsets committed only after the load."
keywords: ["apache camel", "camel yaml dsl", "integration template", "snowflake", "kafka", "data-warehouse", "merge", "batching"]
---

Kafka to Snowflake by micro-batches with staging, a MERGE on the last version and offsets committed after the load.

Template `kafka-to-snowflake` of the [RMIA Template Reference](/projects/template-catalog), category **Data warehouse**. To start a repository from it, see [Create from a template](/projects/tasks/create-from-a-template).

## How it works

Analysts want the orders in Snowflake within minutes, one row per order, as it is
now. Inserting record by record is slow and costly in Snowflake; loading a batch
and committing Kafka before it is in Snowflake can lose it. The integration reads
Kafka by batches, stages each batch in one statement, merges it into the target
table, removes it from the staging table, and commits the offsets last.

`kafka` in batching mode (manual commit) → records checked as JSON → `sql` batch
insert into `ORDERS_STAGING` → `MERGE` into `ORDERS`, last offset per order →
staging rows deleted → offsets committed.

### Files

Under `src/main/resources`, one file per route, error handling configuration and REST contract, all loaded by `camel.main.routes-include-pattern = classpath:routes/*.camel.yaml`.

| file | what it holds |
|---|---|
| `routes/configuration-load-failures.camel.yaml` | error handling `load-failures`: Snowflake unreachable or a statement refused is retried, then left unhandled, so that the consumer does not commit and reads the batch again from t... |
| `routes/route-load-batch.camel.yaml` | route `load-batch`: Takes the records of Kafka by batches, stages the valid ones in Snowflake in one batch insert, merges them into the target table, then commits the ... |
| `routes/route-reject-record.camel.yaml` | route `reject-record`: Puts a record whose value is not a JSON object on the rejected topic, as it came, with its position and the reason, so that it does not stop the lo... |
| `db/snowflake/create-tables.sql` | SQL that creates the Snowflake tables, run once before the first deployment |
| `application.properties` | configuration, every value overridable per environment |

### Error handling

| what happens | what the integration does |
|---|---|
| a record that is not a JSON object | sent to `kafka.topic.rejected` with its position and the reason; the batch goes on without it |
| Snowflake unreachable, or a statement refused | retried `snowflake.max-redeliveries` times, then left unhandled, so nothing is committed and the consumer reads the batch again from the same offsets, for as long as it fails |
| the integration restarts | it goes on from the committed offsets, and a batch loaded is not loaded again |
| a batch loaded twice (a failure after the MERGE, before the commit) | the MERGE gives the same table, because the last version of each order wins again |

The tests ran against fakesnow, a Snowflake emulator, with the Snowflake JDBC driver.
They covered three orders and a later version of one of them in one batch — four rows staged,
three orders, the later version kept — a record that was not JSON set aside, a
restart that reloaded nothing, and fakesnow stopped, when the batch was retried
without commit until it came back, then loaded.

### The SQL

`db/snowflake/create-tables.sql` creates the two tables. The MERGE parses the
staged JSON with `PARSE_JSON`, keeps the last version of each order with
`QUALIFY ROW_NUMBER() OVER (PARTITION BY … ORDER BY KAFKA_OFFSET DESC) = 1`, and
writes typed columns (`DOC:totals.grandTotal::number(14, 2)`) next to the whole
document in a `VARIANT` column, for the fields nobody asked for yet.

### Things worth knowing

- The Snowflake JDBC driver needs `--add-opens=java.base/java.nio=ALL-UNNAMED`
  on Java 17 and later, for Arrow; without it the first query fails with
  `ExceptionInInitializerError` in `UnsafeAllocationManager`. Set it in the JVM
  setting of the integration.
- `JDBC_QUERY_RESULT_FORMAT=JSON` in the JDBC address keeps results out of Arrow
  for the small results the integration reads.
- Key-pair authentication takes `authenticator=SNOWFLAKE_JWT` and `private_key_file`
  in the JDBC address; the private key file is mounted from a stored
  configuration, never put in the repository.
- The driver probes the cloud metadata address `169.254.169.254` at start-up and
  logs failed attempts outside a cloud; it goes on without it.
- Loading costs warehouse time. Larger batches (`batch.max-records`) cost fewer
  statements per order; a warehouse with `AUTO_SUSPEND` stops when traffic does.

### Deploying on RMIA Platform

See [How to use](#how-to-use).

## How to use

Every RMIA template is used the same way. A repository is created from it, adapted, then deployed as an integration whose settings — properties, secrets, storage, replicas — are given per environment. Only the values differ, listed below.

### Create the project

1. In **Integration Fabric**, go to **Integrations**, create a repository and choose **Create routes from template**.
2. In **Template Selection**, search for *Kafka Events to Snowflake, Micro-Batches*, or filter on the **RMIA** source, and select it. **What's included** lists what it brings.
3. In **Repo Configuration**, name the repository after what it will do in your company — `orders-to-snowflake`, not `kafka-to-snowflake` — then create. The Web IDE opens on it.
4. Adapt the routes to your systems if needed. The files and their roles are listed on the [Home](#how-it-works) page. Commit.

The repository is a copy, so later changes to the template do not reach it.

### Before the first deployment

- **Secrets** — a stored configuration in Secret Manager holding `SNOWFLAKE_ACCOUNT`, available in the environment.
- **Kafka topics** — the topics named by `kafka.topic`, `kafka.topic.rejected`, created on the cluster.
- **File** — the Snowflake private key at the `private_key_file` of the JDBC address, as a stored configuration mounted in the integration.
- **Snowflake** — a service user with its RSA public key, a role allowed to use the warehouse and write the two tables, the tables created with `db/snowflake/create-tables.sql`.
- **JVM option** — `--add-opens=java.base/java.nio=ALL-UNNAMED` in the JVM setting, because the Snowflake driver needs it on Java 17 and later.
- **Network** — the systems the integration calls reachable from the environment, through a private link for a system inside the company network.

### Deploy it

1. In **Runtime Manager**, go to **Integrations**, choose **Create Integration**, set **Source mode** to **Git** and choose the repository, then a branch in development or a release in test and production.
2. Turn **Expose HTTP Endpoint** off — this integration answers no HTTP call except its health checks — then create.
3. Choose **Bind to environment**.
4. Under **Add Capability**, **Configuration**, add a property file holding the values of the table below for this environment.
5. Under **Add Capability**, **Environment**, add one line per secret, read from the stored configuration — `SNOWFLAKE_ACCOUNT=secret:<configuration>/<key>`.
6. Under **Add Capability**, **Volumes**, mount the stored configuration that holds the Snowflake private key at the `private_key_file` of the JDBC address.
7. In **Overview**, open the **Scaling** tab and set the replicas — up to the partitions of the topic.
8. Choose **Apply changes**. The environment builds the image from the repository and starts the integration.

A property changed later is applied when the integration restarts; with **Hot Reload** on, a change of the property file restarts it.

### Properties

The values in `application.properties` are defaults for running the project locally. In an environment, each is overridden by the property file of the integration, so write there only what differs.

| property | default | definition | explanation | how to change it |
|---|---|---|---|---|
| `quarkus.datasource.jdbc.url` | `jdbc:snowflake://${SNOWFLAKE_ACCOUNT:myorg-myaccount}.snowflakecomputing.com/?db=CAMELX&schema=PUBLIC&warehouse=CAMELX_WH&role=CAMELX_LOADER&authenticator=SNOWFLAKE_JWT&private_key_file=/deployments/snowflake/rsa_key.p8&JDBC_QUERY_RESULT_FORMAT=JSON` | JDBC address of Snowflake, with database, schema, warehouse, role and key-pair authentication. | `jdbc:snowflake://<org>-<account>.snowflakecomputing.com/?db=…&schema=…&warehouse=…&role=…&authenticator=SNOWFLAKE_JWT&private_key_file=<path>&JDBC_QUERY_RESULT_FORMAT=JSON`; the account comes from `SNOWFLAKE_ACCOUNT`. | Property file of the integration, one per environment |
| `quarkus.datasource.username` | `CAMELX_LOADER` | Snowflake user of the integration. | A service user (`TYPE = SERVICE`) with an RSA public key, no password. | Property file of the integration, one per environment |
| `quarkus.datasource.jdbc.min-size` | `1` | Connections kept open. | — | Property file of the integration; the default suits most cases |
| `quarkus.datasource.jdbc.max-size` | `4` | Most connections open at once. | Each open connection is a Snowflake session; a warehouse is billed for the time it runs queries, whatever the number of connections. | Property file of the integration; the default suits most cases |
| `snowflake.staging-table` | `ORDERS_STAGING` | Table the batches are staged in. | Emptied of each batch once it is merged. | Property file of the integration, one per environment |
| `snowflake.target-table` | `ORDERS` | Table the orders are merged into. | One row per order, the last version wins. | Property file of the integration, one per environment |
| `snowflake.max-redeliveries` | `3` | Retries of a batch when Snowflake fails. | After them, the batch is read again from Kafka, because nothing is committed until it is loaded. | Property file of the integration; the default suits most cases |
| `snowflake.redelivery-delay` | `5000` | Milliseconds before the first retry, doubled each time. | — | Property file of the integration; the default suits most cases |
| `batch.max-records` | `500` | Records read from Kafka per batch. | Larger batches cost fewer Snowflake statements per record. | Property file of the integration; the default suits most cases |
| `batch.interval-ms` | `5000` | Milliseconds after which a smaller batch is loaded anyway. | The longest an order waits before it reaches Snowflake when traffic is low. | Property file of the integration; the default suits most cases |
| `kafka.brokers` | `localhost:9092` | Kafka bootstrap servers. | Comma-separated `host:port`. A secured cluster also needs `camel.component.kafka.security-protocol`, `sasl-mechanism` and `sasl-jaas-config` in the same property file, the JAAS configuration from a stored configuration. | Property file of the integration, one per environment |
| `kafka.group-id` | `kafka-to-snowflake` | Consumer group. | Its committed offsets are the position of the loader, so keep it across deployments. | Property file of the integration, one per environment |
| `kafka.topic` | `orders.canonical` | Topic of the canonical orders. | — | Property file of the integration, one per environment |
| `kafka.topic.rejected` | `orders.canonical.rejected-by-loader` | Topic of the records that are not JSON objects. | As received, with their position and the reason. | Property file of the integration, one per environment |

#### Properties of the project

Kept as they are; listed so that their role is known.

| property | value | definition | explanation |
|---|---|---|---|
| `camel.main.routes-include-pattern` | `classpath:routes/*.camel.yaml` | Files Camel loads as routes. | Every `routes/*.camel.yaml` file is loaded; a route written elsewhere is ignored. |
| `quarkus.otel.metrics.enabled` | `true` | Exports the metrics through OpenTelemetry. | RMIA Observe reads the route and JVM metrics from there. |
| `quarkus.kafka.devservices.enabled` | `false` | Stops Quarkus from starting a Kafka container of its own in dev mode. | The integration always uses the brokers it is given. |
| `quarkus.datasource.db-kind` | `other` | Kind of database. | The driver and the migrations are written for PostgreSQL. |
| `quarkus.datasource.jdbc.driver` | `net.snowflake.client.jdbc.SnowflakeDriver` | JDBC driver class. | The Snowflake driver; `db-kind = other` because Quarkus has no Snowflake kind. |
| `quarkus.datasource.devservices.enabled` | `false` | Stops Quarkus from starting a database container of its own in dev mode. | The integration always uses the database it is given. |

### Changing more than a value

- **A system, a path, a mapping** — change the route or the mapping file in the repository, commit, and apply a new build, because a property changes a value and leaves the flow as it is.
- **A property of your own** — add it to `application.properties` with a default, read it as `{{name}}` in a route, and set it per environment like the others.
- **A Camel component option** — any `camel.component.<component>.<option>` written in the property file configures that component, without changing the routes.
- **The error handling** — in the `configuration-*.camel.yaml` files, which set the exceptions retried, their number and delay, and where a message goes after them.

## Enterprise use cases

The template lands business events in the data warehouse, as tables analysts can
query, without a separate ingestion product.

### Orders from every shop in the warehouse (retail, e-commerce)

The canonical orders of [`canonical-order-hub`](/projects/templates/canonical-order-hub) feed sales reporting, margin
analysis and demand forecasting.

| Role | System | Hosting | Protocol |
|---|---|---|---|
| Source | Kafka `orders.canonical` | Company cluster | Kafka |
| Target | Snowflake `ORDERS` | SaaS (AWS, Azure or GCP region) | JDBC over HTTPS, key-pair authentication |

- **Adapt** — the typed columns of the MERGE to what reporting needs; the
  `VARIANT` column keeps the rest.
- **Why this template** — an order that changes status is one row with its last
  state, not one row per event; nothing is lost when Snowflake is unavailable.

### Payments and refunds for finance (fintech, marketplaces)

Finance reconciles payments with the bank statements in Snowflake every morning.

| Role | System | Hosting | Protocol |
|---|---|---|---|
| Source | Kafka `payments.*` | Cloud | Kafka |
| Target | Snowflake `PAYMENTS` | SaaS | JDBC |

- **Adapt** — the key to the payment id; `batch.interval-ms` to the freshness
  finance needs.

### IoT measurements for operations analytics (manufacturing, utilities)

Machine and meter readings arrive on Kafka at high rates.

| Role | System | Hosting | Protocol |
|---|---|---|---|
| Source | Kafka `telemetry.*` | On-premise cluster | Kafka |
| Target | Snowflake | SaaS | JDBC |

- **Adapt** — an append instead of a MERGE (every reading is kept), larger
  batches; above a few thousand records per second, Snowpipe Streaming fits
  better than JDBC.

### When it does not fit

- When the data comes from a database, use change data capture, as [`cdc-postgres-to-kafka`](/projects/templates/cdc-postgres-to-kafka)
  does, then this template.
- Files that land in a bucket are read by Snowflake itself with `COPY INTO` or Snowpipe.
