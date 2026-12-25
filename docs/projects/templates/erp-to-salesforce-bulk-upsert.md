---
title: "ERP Accounts to Salesforce, Bulk API 2.0"
sidebar_label: "ERP Accounts to Salesforce, Bulk API 2.0"
description: "ERP accounts to Salesforce with Bulk API 2.0, by incremental read, upsert by external id, job followed to its end, refused rows kept with their reason."
keywords: ["apache camel", "camel yaml dsl", "integration template", "salesforce", "bulk-api", "erp", "sync", "postgresql", "crm"]
---

ERP accounts to Salesforce with Bulk API 2.0, upserted by external id, with job follow-up and refused rows kept.

Template `erp-to-salesforce-bulk-upsert` of the [RMIA Template Reference](/projects/template-catalog), category **Salesforce**. To start a repository from it, see [Create from a template](/projects/tasks/create-from-a-template).

## How it works

The ERP is the reference for customer accounts; Salesforce must follow, for
thousands of accounts, without spending the daily API calls one record at a time.
Bulk API 2.0 takes a CSV of up to 150 MB in one job and processes it on the
Salesforce side. The integration reads what changed in the ERP, sends it as one
job, follows the job to its end, keeps the rows Salesforce refused, and moves
its position only then.

`quartz` cron → position in `sync_state` → accounts changed after
`(updated_at, erp_id)` → CSV with the Salesforce field names → `bulk2CreateJob`
(upsert, `ERP_Id__c`) → `bulk2CreateBatch` → `bulk2CloseJob` → `bulk2GetJob`
until `JobComplete` → `bulk2GetFailedResults` into `sync_errors` → position
moved.

### Files

Under `src/main/resources`, one file per route, error handling configuration and REST contract, all loaded by `camel.main.routes-include-pattern = classpath:routes/*.camel.yaml`.

| file | what it holds |
|---|---|
| `routes/configuration-failures-go-to-the-caller.camel.yaml` | error handling `failures-go-to-the-caller`: The job steps handle none of their errors, so that the scheduled run sees a failure and keeps its position. |
| `routes/configuration-sync-failures.camel.yaml` | error handling `sync-failures`: A run that cannot complete its job leaves the position where it was, so that the next run sends the same accounts again; an upsert by external id m... |
| `routes/route-bulk-upsert.camel.yaml` | route `bulk-upsert`: Runs one Bulk API 2.0 ingest job, upsert by external id, from creation to completion, and records the rows Salesforce refused. |
| `routes/route-record-refused-rows.camel.yaml` | route `record-refused-rows`: Reads the rows Salesforce refused in the job, with its reason for each, and keeps them in sync_errors for someone to fix in the ERP; a fixed accoun... |
| `routes/route-sync-accounts.camel.yaml` | route `sync-accounts`: On each run, reads the ERP accounts changed since the last position, upserts them in Salesforce in one Bulk API 2.0 job, records the rows Salesforc... |
| `db/migration/V1__sync_state.sql` | Flyway migration, run at start-up |
| `application.properties` | configuration, every value overridable per environment |

### Error handling

| what happens | what the integration does |
|---|---|
| Salesforce refuses some rows (a required field missing, a value too long…) | each refused row goes to `sync_errors` with `sf__Error`, the row and the job id; the others are in Salesforce; the position moves |
| Salesforce unavailable (503), the token refused, the API limit reached | the run stops, logged `accounts.sync_failed`; the position does not move; the next run sends the same accounts again |
| the job ends `Failed` or `Aborted` | same, with the job's `errorMessage` |
| the job is still running after `sync.max-polls` checks | same; the job goes on in Salesforce and the next run sends the accounts again |
| the ERP database unreachable | same |

Sending the same accounts again is harmless, because an upsert by external id updates
the account it finds. A refused account is fixed in the ERP; its new
`updated_at` makes the next run send it again.

Tested against PostgreSQL and a Bulk API 2.0 mock with three accounts sent, one
refused for a missing `Name` and kept in `sync_errors`, the position moved past
the batch; then the job creation answered 503, the run failed and the position
stayed; then the next run sent the new account.

### The CSV

```csv
ERP_Id__c,Name,VAT_Number__c,BillingStreet,BillingCity,BillingPostalCode,BillingCountry,Phone,Website
ACC-0001,Ateliers Durand SAS,FR32412345678,12 rue des Forges,Lyon,69007,France,+33 4 72 00 00 01,https://durand.example
```

The SQL column aliases are the API names of the Salesforce fields, and the CSV
header lists them in order. `ERP_Id__c` and `VAT_Number__c` are custom fields to
create in Salesforce; `ERP_Id__c` must be marked *External ID* and *Unique*. With
State and Country picklists enabled, send `BillingCountryCode` (`FR`) instead of
`BillingCountry`.

### Things worth knowing

- The job's `Job` object carries `java.time.Instant` dates, so it is serialised with
  the `JavaTimeModule` of Jackson.
- A job costs a handful of API calls whatever its size — create, upload, close,
  and one per status check, which `sync.poll-delay` sets — instead of one per
  record; Bulk API 2.0 has its own daily limit on records processed.
- The Quartz trigger is `stateful`, which means a run that lasts longer than the interval
  is not started twice.

### What was tested, and what was not

The Bulk API 2.0 calls were answered by WireMock, following the shapes of the
Salesforce documentation; a real org was not reached. Test against a Developer
Edition org before production, since field-level security and validation rules decide
which rows Salesforce refuses.

### Deploying on RMIA Platform

See [How to use](#how-to-use). Run a single replica.

## How to use

Every RMIA template is used the same way. A repository is created from it, adapted, then deployed as an integration whose settings — properties, secrets, storage, replicas — are given per environment. Only the values differ, listed below.

### Create the project

1. In **Integration Fabric**, go to **Integrations**, create a repository and choose **Create routes from template**.
2. In **Template Selection**, search for *ERP Accounts to Salesforce, Bulk API 2.0*, or filter on the **RMIA** source, and select it. **What's included** lists what it brings.
3. In **Repo Configuration**, name the repository after what it will do in your company — `erp-accounts-to-salesforce`, not `erp-to-salesforce-bulk-upsert` — then create. The Web IDE opens on it.
4. Adapt the routes to your systems if needed. The files and their roles are listed on the [Home](#how-it-works) page. Commit.

The repository is a copy, so later changes to the template do not reach it.

### Before the first deployment

- **Secrets** — a stored configuration in Secret Manager holding `DB_PASSWORD`, `SF_CLIENT_ID`, `SF_CLIENT_SECRET`, available in the environment.
- **Database** — the ERP database reachable, with a user that reads the accounts; Flyway creates `sync_state` and `sync_errors` next to them.
- **Salesforce** — the custom fields `ERP_Id__c` (External ID, Unique) and `VAT_Number__c` on Account; a connected app with the client credentials flow, whose run-as user may create and edit accounts and use the Bulk API.
- **Network** — the systems the integration calls reachable from the environment, through a private link for a system inside the company network.

### Deploy it

1. In **Runtime Manager**, go to **Integrations**, choose **Create Integration**, set **Source mode** to **Git** and choose the repository, then a branch in development or a release in test and production.
2. Turn **Expose HTTP Endpoint** off — this integration answers no HTTP call except its health checks — then create.
3. Choose **Bind to environment**.
4. Under **Add Capability**, **Configuration**, add a property file holding the values of the table below for this environment.
5. Under **Add Capability**, **Environment**, add one line per secret, read from the stored configuration — `DB_PASSWORD=secret:<configuration>/<key>`, `SF_CLIENT_ID=secret:<configuration>/<key>`, `SF_CLIENT_SECRET=secret:<configuration>/<key>`.
6. In **Overview**, open the **Scaling** tab and set the replicas — one.
7. Choose **Apply changes**. The environment builds the image from the repository and starts the integration.

A property changed later is applied when the integration restarts; with **Hot Reload** on, a change of the property file restarts it.

### Properties

The values in `application.properties` are defaults for running the project locally. In an environment, each is overridden by the property file of the integration, so write there only what differs.

| property | default | definition | explanation | how to change it |
|---|---|---|---|---|
| `quarkus.datasource.jdbc.url` | `jdbc:postgresql://localhost:5432/erp` | JDBC address of the database. | `jdbc:postgresql://<host>:<port>/<database>`; add `?sslmode=require` for a database that requires TLS. | Property file of the integration, one per environment |
| `quarkus.datasource.username` | `sync` | Database user. | The user needs the rights the migrations and the queries use, enough to create the tables once, then read and write them. | Property file of the integration, one per environment |
| `quarkus.datasource.password` | `${DB_PASSWORD:}` | Password of the database user. | Read from the environment, never written in the file. | Stored configuration in Secret Manager, given to the integration as the environment variable `DB_PASSWORD` |
| `quarkus.flyway.migrate-at-start` | `true` | Applies the migrations of `db/migration` at start-up. | Creates the tables the routes use, and upgrades them when a new migration is added. Set it to `false` only when a DBA applies the migrations. | Property file of the integration; the default suits most cases |
| `camel.component.salesforce.login-url` | `https://mycompany.my.salesforce.com` | Address the integration logs in at. | The My Domain URL of the org (`https://<domain>.my.salesforce.com`), which the client credentials flow requires; for a sandbox, its own My Domain URL. | Property file of the integration, one per environment |
| `camel.component.salesforce.client-id` | `${SF_CLIENT_ID:}` | Consumer key of the connected app. | Read from the environment, never written in the file. | Stored configuration in Secret Manager, given to the integration as the environment variable `SF_CLIENT_ID` |
| `camel.component.salesforce.client-secret` | `${SF_CLIENT_SECRET:}` | Consumer secret of the connected app. | Read from the environment, never written in the file. | Stored configuration in Secret Manager, given to the integration as the environment variable `SF_CLIENT_SECRET` |
| `camel.component.salesforce.api-version` | `62.0` | Salesforce API version used. | Change it when the org and the Camel component both support a newer one. | Property file of the integration; the default suits most cases |
| `sync.cron` | `0 0/15 * * * ?` | When a run starts, as a Quartz cron expression. | `0 0/15 * * * ?` is every quarter of an hour; a run still going when the next is due is not started twice. | Property file of the integration, one per environment |
| `sync.batch-size` | `10000` | Accounts sent per run, in one job. | A Bulk API 2.0 job takes up to 150 MB of CSV. | Property file of the integration; the default suits most cases |
| `sync.poll-delay` | `5000` | Milliseconds between two checks of the job. | Each check is an API call. | Property file of the integration; the default suits most cases |
| `sync.max-polls` | `120` | Checks after which the run gives up waiting for the job. | The job goes on in Salesforce; the position does not move and the next run sends the accounts again. | Property file of the integration; the default suits most cases |
| `salesforce.object` | `Account` | Salesforce object written. | — | Property file of the integration, one per environment |
| `salesforce.external-id-field` | `ERP_Id__c` | Field the upsert matches records on. | A custom field marked External ID and Unique, holding the ERP id. | Property file of the integration, one per environment |

#### Properties of the project

Kept as they are; listed so that their role is known.

| property | value | definition | explanation |
|---|---|---|---|
| `camel.main.routes-include-pattern` | `classpath:routes/*.camel.yaml` | Files Camel loads as routes. | Every `routes/*.camel.yaml` file is loaded; a route written elsewhere is ignored. |
| `quarkus.otel.metrics.enabled` | `true` | Exports the metrics through OpenTelemetry. | RMIA Observe reads the route and JVM metrics from there. |
| `quarkus.datasource.db-kind` | `postgresql` | Kind of database. | The driver and the migrations are written for PostgreSQL. |
| `quarkus.datasource.devservices.enabled` | `false` | Stops Quarkus from starting a database container of its own in dev mode. | The integration always uses the database it is given. |
| `quarkus.flyway.baseline-on-migrate` | `true` | Accepts a database that already has tables. | The customer tables exist before the integration, so Flyway starts its history next to them instead of refusing the schema. |
| `quarkus.flyway.baseline-version` | `0` | Version given to the existing schema. | `0`, so that the migration `V1` of the template still runs. |
| `camel.component.salesforce.authentication-type` | `CLIENT_CREDENTIALS` | OAuth flow used to log in to Salesforce. | `CLIENT_CREDENTIALS`: a connected app with the client credentials flow enabled and a run-as user. `JWT` needs a keystore instead of a secret. |

### Changing more than a value

- **A system, a path, a mapping** — change the route or the mapping file in the repository, commit, and apply a new build, because a property changes a value and leaves the flow as it is.
- **A property of your own** — add it to `application.properties` with a default, read it as `{{name}}` in a route, and set it per environment like the others.
- **A Camel component option** — any `camel.component.<component>.<option>` written in the property file configures that component, without changing the routes.
- **The error handling** — in the `configuration-*.camel.yaml` files, which set the exceptions retried, their number and delay, and where a message goes after them.

## Enterprise use cases

The template keeps large volumes of reference data in Salesforce in step with
the system that owns them.

### Customer accounts from the ERP (manufacturing, distribution)

The ERP owns customers, with their legal name, VAT number, billing address and credit status.
Sales must see the same in Salesforce, for 80,000 accounts.

| Role | System | Hosting | Protocol |
|---|---|---|---|
| Source | ERP database (PostgreSQL, or a replica of the ERP's database) | On-premise, reached through a private link | JDBC |
| Target | Salesforce Sales Cloud, Account by `ERP_Id__c` | SaaS | Bulk API 2.0, OAuth client credentials |

- **Adapt** — the query to the ERP's tables or a view prepared by the ERP team;
  the field list to the Salesforce fields.
- **Why this template** — 80,000 accounts take one job instead of 80,000 API
  calls; an account Salesforce refuses is listed with its reason.

### Products and price books (consumer goods, industrial equipment)

Sales quotes in Salesforce need the products and prices of the ERP, updated
every night.

| Role | System | Hosting | Protocol |
|---|---|---|---|
| Source | ERP or PIM | On-premise | JDBC |
| Target | Salesforce `Product2`, then `PricebookEntry` | SaaS | Bulk API 2.0 |

- **Adapt** — `salesforce.object` to `Product2` with its external id; a second
  integration for the price book entries, which reference the products.

### Contracts and installed base (utilities, equipment rental)

Field and service teams in Salesforce need the installed equipment and the
contracts managed in a billing system.

| Role | System | Hosting | Protocol |
|---|---|---|---|
| Source | Billing system database | On-premise, legacy | JDBC |
| Target | Salesforce `Asset`, custom `Contract__c` | SaaS | Bulk API 2.0 |

- **Adapt** — one integration per object, scheduled in the order of their
  references.

### When it does not fit

- For a few changes that must arrive within seconds, call the REST API per record
  (`upsertSObject`), or `composite` for small groups.
- When changes go from Salesforce to other systems, see [`salesforce-cdc-to-kafka`](/projects/templates/salesforce-cdc-to-kafka).
