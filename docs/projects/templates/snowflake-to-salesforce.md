---
title: "Snowflake Scores to Salesforce (Reverse ETL)"
sidebar_label: "Snowflake Scores to Salesforce (Reverse ETL)"
description: "Reverse ETL from Snowflake to Salesforce with scores read incrementally, Bulk API 2.0 upsert by external id, position and refused rows kept in Snowflake."
keywords: ["apache camel", "camel yaml dsl", "integration template", "snowflake", "salesforce", "reverse-etl", "bulk-api", "crm"]
---

Reverse ETL from Snowflake to Salesforce with scores read incrementally, a Bulk API 2.0 upsert and the position kept in Snowflake.

Template `snowflake-to-salesforce` of the [RMIA Template Reference](/projects/template-catalog), category **Data warehouse**. To start a repository from it, see [Create from a template](/projects/tasks/create-from-a-template).

## How it works

The data team computes churn risk, lifetime value and segments in Snowflake; sales
works in Salesforce. The integration brings the scores to the accounts every
morning. It reads what was scored since its last run, sends it in one Bulk API 2.0
job, records the rows Salesforce refused next to the data, and moves its position
only once the job has completed.

`quartz` cron → position in `SYNC_STATE` → scores after `(SCORED_AT, ERP_ID)` →
CSV with the Salesforce field names → `bulk2CreateJob` (upsert, `ERP_Id__c`) →
`bulk2CreateBatch` → `bulk2CloseJob` → `bulk2GetJob` until `JobComplete` → refused
rows into `SYNC_ERRORS` → position moved.

### Files

Under `src/main/resources`, one file per route, error handling configuration and REST contract, all loaded by `camel.main.routes-include-pattern = classpath:routes/*.camel.yaml`.

| file | what it holds |
|---|---|
| `routes/configuration-failures-go-to-the-caller.camel.yaml` | error handling `failures-go-to-the-caller`: The job steps handle none of their errors, so that the scheduled run sees a failure and keeps its position. |
| `routes/configuration-sync-failures.camel.yaml` | error handling `sync-failures`: A run that cannot read Snowflake or complete its Salesforce job leaves the position where it was, so that the next run sends the same scores again;... |
| `routes/route-bulk-upsert.camel.yaml` | route `bulk-upsert`: Runs one Bulk API 2.0 ingest job, upsert by external id, from creation to completion, and records the rows Salesforce refused. |
| `routes/route-record-refused-rows.camel.yaml` | route `record-refused-rows`: Reads the rows Salesforce refused in the job, with its reason for each, and keeps them in SYNC_ERRORS in Snowflake, next to the data, for the data ... |
| `routes/route-sync-scores.camel.yaml` | route `sync-scores`: On each run, reads in Snowflake the customer scores computed since the last position, upserts them on the Salesforce accounts in one Bulk API 2.0 j... |
| `db/snowflake/create-tables.sql` | SQL that creates the Snowflake tables, run once before the first deployment |
| `application.properties` | configuration, every value overridable per environment |

### Error handling

| what happens | what the integration does |
|---|---|
| Salesforce refuses rows (an account without a required field…) | each refused row goes to `SYNC_ERRORS` with `sf__Error` and the job id; the position moves |
| Snowflake unreachable | the run stops before Salesforce is called, logged `scores.sync_failed`; the position does not move |
| Salesforce unavailable, the job `Failed` or `Aborted`, still running after `sync.max-polls` checks | the run stops; the position does not move; the next run sends the same scores again, which the upsert makes harmless |

In the tests against fakesnow, a Snowflake emulator, and a Bulk API 2.0 mock, three
scores were sent in one job, one was refused and kept in `SYNC_ERRORS`, and the position
moved to the last score; the next run sent nothing; with fakesnow stopped, the run failed
before any Salesforce job was created.

### The SQL

`db/snowflake/create-tables.sql` creates `SYNC_STATE` and `SYNC_ERRORS`.
Snowflake has no row comparison, so the position is written out as
`SCORED_AT > :w or (SCORED_AT = :w and ERP_ID > :id)`, ordered on the same pair.
Aliases in double quotes keep the case of the Salesforce field names
(`ERP_ID as "ERP_Id__c"`); without quotes Snowflake returns them in upper case.

### Things worth knowing

- The same JVM option and JDBC address as [`kafka-to-snowflake`](/projects/templates/kafka-to-snowflake):
  `--add-opens=java.base/java.nio=ALL-UNNAMED`, key-pair authentication,
  `JDBC_QUERY_RESULT_FORMAT=JSON`.
- Snowflake returns column names in upper case, so the JSONPath expressions read
  `$.WATERMARK`, `$[-1].SCORED_AT`.
- The scores table can be a view over the data team's model; the integration
  only needs the four columns and `SCORED_AT`.
- The Bulk API part is the one of [`erp-to-salesforce-bulk-upsert`](/projects/templates/erp-to-salesforce-bulk-upsert), tested the
  same way.

### Deploying on RMIA Platform

See [How to use](#how-to-use). Run a single replica.

## How to use

Every RMIA template is used the same way. A repository is created from it, adapted, then deployed as an integration whose settings — properties, secrets, storage, replicas — are given per environment. Only the values differ, listed below.

### Create the project

1. In **Integration Fabric**, go to **Integrations**, create a repository and choose **Create routes from template**.
2. In **Template Selection**, search for *Snowflake Scores to Salesforce (Reverse ETL)*, or filter on the **RMIA** source, and select it. **What's included** lists what it brings.
3. In **Repo Configuration**, name the repository after what it will do in your company — `scores-to-salesforce`, not `snowflake-to-salesforce` — then create. The Web IDE opens on it.
4. Adapt the routes to your systems if needed. The files and their roles are listed on the [Home](#how-it-works) page. Commit.

The repository is a copy, so later changes to the template do not reach it.

### Before the first deployment

- **Secrets** — a stored configuration in Secret Manager holding `SNOWFLAKE_ACCOUNT`, `SF_CLIENT_ID`, `SF_CLIENT_SECRET`, available in the environment.
- **File** — the Snowflake private key at the `private_key_file` of the JDBC address, as a stored configuration mounted in the integration.
- **Snowflake** — a service user with its RSA public key, a role allowed to read the scores and write `SYNC_STATE` and `SYNC_ERRORS`, created with `db/snowflake/create-tables.sql`.
- **Salesforce** — the custom fields on Account (`ERP_Id__c` External ID and Unique, `Churn_Risk__c`, `Lifetime_Value__c`, `Segment__c`); a connected app with the client credentials flow.
- **JVM option** — `--add-opens=java.base/java.nio=ALL-UNNAMED` in the JVM setting.
- **Network** — the systems the integration calls reachable from the environment, through a private link for a system inside the company network.

### Deploy it

1. In **Runtime Manager**, go to **Integrations**, choose **Create Integration**, set **Source mode** to **Git** and choose the repository, then a branch in development or a release in test and production.
2. Turn **Expose HTTP Endpoint** off — this integration answers no HTTP call except its health checks — then create.
3. Choose **Bind to environment**.
4. Under **Add Capability**, **Configuration**, add a property file holding the values of the table below for this environment.
5. Under **Add Capability**, **Environment**, add one line per secret, read from the stored configuration — `SNOWFLAKE_ACCOUNT=secret:<configuration>/<key>`, `SF_CLIENT_ID=secret:<configuration>/<key>`, `SF_CLIENT_SECRET=secret:<configuration>/<key>`.
6. Under **Add Capability**, **Volumes**, mount the stored configuration that holds the Snowflake private key at the `private_key_file` of the JDBC address.
7. In **Overview**, open the **Scaling** tab and set the replicas — one.
8. Choose **Apply changes**. The environment builds the image from the repository and starts the integration.

A property changed later is applied when the integration restarts; with **Hot Reload** on, a change of the property file restarts it.

### Properties

The values in `application.properties` are defaults for running the project locally. In an environment, each is overridden by the property file of the integration, so write there only what differs.

| property | default | definition | explanation | how to change it |
|---|---|---|---|---|
| `quarkus.datasource.jdbc.url` | `jdbc:snowflake://${SNOWFLAKE_ACCOUNT:myorg-myaccount}.snowflakecomputing.com/?db=ANALYTICS&schema=CUSTOMER&warehouse=CAMELX_WH&role=CAMELX_REVERSE_ETL&authenticator=SNOWFLAKE_JWT&private_key_file=/deployments/snowflake/rsa_key.p8&JDBC_QUERY_RESULT_FORMAT=JSON` | JDBC address of Snowflake, with database, schema, warehouse, role and key-pair authentication. | `jdbc:snowflake://<org>-<account>.snowflakecomputing.com/?db=…&schema=…&warehouse=…&role=…&authenticator=SNOWFLAKE_JWT&private_key_file=<path>&JDBC_QUERY_RESULT_FORMAT=JSON`; the account comes from `SNOWFLAKE_ACCOUNT`. | Property file of the integration, one per environment |
| `quarkus.datasource.username` | `CAMELX_REVERSE_ETL` | Snowflake user of the integration. | A service user (`TYPE = SERVICE`) with an RSA public key, no password. | Property file of the integration, one per environment |
| `quarkus.datasource.jdbc.min-size` | `0` | Connections kept open. | — | Property file of the integration; the default suits most cases |
| `quarkus.datasource.jdbc.max-size` | `2` | Most connections open at once. | Each open connection is a Snowflake session; a warehouse is billed for the time it runs queries, whatever the number of connections. | Property file of the integration; the default suits most cases |
| `camel.component.salesforce.login-url` | `https://mycompany.my.salesforce.com` | Address the integration logs in at. | The My Domain URL of the org (`https://<domain>.my.salesforce.com`), which the client credentials flow requires; for a sandbox, its own My Domain URL. | Property file of the integration, one per environment |
| `camel.component.salesforce.client-id` | `${SF_CLIENT_ID:}` | Consumer key of the connected app. | Read from the environment, never written in the file. | Stored configuration in Secret Manager, given to the integration as the environment variable `SF_CLIENT_ID` |
| `camel.component.salesforce.client-secret` | `${SF_CLIENT_SECRET:}` | Consumer secret of the connected app. | Read from the environment, never written in the file. | Stored configuration in Secret Manager, given to the integration as the environment variable `SF_CLIENT_SECRET` |
| `camel.component.salesforce.api-version` | `62.0` | Salesforce API version used. | Change it when the org and the Camel component both support a newer one. | Property file of the integration; the default suits most cases |
| `snowflake.scores-table` | `CUSTOMER_SCORES` | Table of the scores computed by the data team. | Read by `SCORED_AT` and `ERP_ID`; a view works as well. | Property file of the integration, one per environment |
| `sync.cron` | `0 0 6 * * ?` | When a run starts, as a Quartz cron expression. | `0 0 6 * * ?` is every day at 06:00, after the nightly scoring. | Property file of the integration, one per environment |
| `sync.batch-size` | `50000` | Scores sent per run, in one job. | — | Property file of the integration; the default suits most cases |
| `sync.poll-delay` | `10000` | Milliseconds between two checks of the Salesforce job. | — | Property file of the integration; the default suits most cases |
| `sync.max-polls` | `180` | Checks after which the run gives up waiting for the job. | The position does not move, so the next run sends the same scores again. | Property file of the integration; the default suits most cases |
| `salesforce.object` | `Account` | Salesforce object written. | — | Property file of the integration, one per environment |
| `salesforce.external-id-field` | `ERP_Id__c` | Field the upsert matches records on. | A custom field marked External ID and Unique. | Property file of the integration, one per environment |

#### Properties of the project

Kept as they are; listed so that their role is known.

| property | value | definition | explanation |
|---|---|---|---|
| `camel.main.routes-include-pattern` | `classpath:routes/*.camel.yaml` | Files Camel loads as routes. | Every `routes/*.camel.yaml` file is loaded; a route written elsewhere is ignored. |
| `quarkus.otel.metrics.enabled` | `true` | Exports the metrics through OpenTelemetry. | RMIA Observe reads the route and JVM metrics from there. |
| `quarkus.datasource.db-kind` | `other` | Kind of database. | The driver and the migrations are written for PostgreSQL. |
| `quarkus.datasource.jdbc.driver` | `net.snowflake.client.jdbc.SnowflakeDriver` | JDBC driver class. | The Snowflake driver; `db-kind = other` because Quarkus has no Snowflake kind. |
| `quarkus.datasource.devservices.enabled` | `false` | Stops Quarkus from starting a database container of its own in dev mode. | The integration always uses the database it is given. |
| `camel.component.salesforce.authentication-type` | `CLIENT_CREDENTIALS` | OAuth flow used to log in to Salesforce. | `CLIENT_CREDENTIALS`: a connected app with the client credentials flow enabled and a run-as user. `JWT` needs a keystore instead of a secret. |

### Changing more than a value

- **A system, a path, a mapping** — change the route or the mapping file in the repository, commit, and apply a new build, because a property changes a value and leaves the flow as it is.
- **A property of your own** — add it to `application.properties` with a default, read it as `{{name}}` in a route, and set it per environment like the others.
- **A Camel component option** — any `camel.component.<component>.<option>` written in the property file configures that component, without changing the routes.
- **The error handling** — in the `configuration-*.camel.yaml` files, which set the exceptions retried, their number and delay, and where a message goes after them.

## Enterprise use cases

The template brings what the data team computes back to the people who act on it,
in the tool they use.

### Churn risk and lifetime value on the accounts (SaaS, telecom, insurance)

Data scientists score every customer each night; account managers should see the
score on the account and call the ones at risk.

| Role | System | Hosting | Protocol |
|---|---|---|---|
| Source | Snowflake `CUSTOMER_SCORES`, written by the scoring pipeline | SaaS | JDBC, key-pair authentication |
| Target | Salesforce Account | SaaS | Bulk API 2.0, OAuth client credentials |

- **Adapt** — the fields to the scores of the data team; `sync.cron` after the
  scoring job.
- **Why this template** — tens of thousands of accounts in one job; a score
  Salesforce refuses is listed next to the data, for the data team to see.

### Product usage for customer success (B2B software)

Product usage is aggregated in Snowflake as active users, features used and last
login. Customer success managers need it on the account.

| Role | System | Hosting | Protocol |
|---|---|---|---|
| Source | Snowflake view over the product events | SaaS | JDBC |
| Target | Salesforce Account or a custom object | SaaS | Bulk API 2.0 |

- **Adapt** — the scores table replaced by a view; a custom object for the usage
  history.

### Marketing segments (retail, consumer brands)

Segments computed in the warehouse drive campaigns run from Salesforce Marketing
Cloud or Sales Cloud lists.

| Role | System | Hosting | Protocol |
|---|---|---|---|
| Source | Snowflake `SEGMENTS` | SaaS | JDBC |
| Target | Salesforce Contact or Lead | SaaS | Bulk API 2.0 |

- **Adapt** — `salesforce.object` to `Contact`, the external id to the customer
  id kept on the contact.

### When it does not fit

- When the target is the ERP or another database, a SQL route writes there directly.
- If scores must reach Salesforce within seconds, publish them on Kafka and call the
  REST API per record.
