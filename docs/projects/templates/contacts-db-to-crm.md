---
title: "Customer Database to CRM Sync"
sidebar_label: "Customer Database to CRM Sync"
description: "Incremental customer database to CRM sync with an (updated_at, id) watermark, throttled upserts by external id, refused contacts kept in an error table."
keywords: ["apache camel", "camel yaml dsl", "integration template", "crm", "database", "sync", "throttle", "postgresql"]
---

Incremental customer database to CRM synchronisation with a watermark, throttling and an error table.

Template `contacts-db-to-crm` of the [RMIA Template Reference](/projects/template-catalog), category **CRM**. To start a repository from it, see [Create from a template](/projects/tasks/create-from-a-template).

## How it works

The customer database is the reference; the CRM must follow. Each run reads the
customers changed since the last position, upserts them in the CRM by their id
in the database, at a pace the CRM API accepts, and moves the position. A
contact that cannot be sent is kept in a table for someone to look at, without
stopping the others.

### Files

Under `src/main/resources`, one file per route, error handling configuration and REST contract, all loaded by `camel.main.routes-include-pattern = classpath:routes/*.camel.yaml`.

| file | what it holds |
|---|---|
| `routes/configuration-contact-failures.camel.yaml` | error handling `contact-failures`: A contact the CRM cannot take now is retried with an exponential back-off; one it still refuses, or refuses outright, is recorded in sync_errors an... |
| `routes/configuration-failures-go-to-the-caller.camel.yaml` | error handling `failures-go-to-the-caller`: The CRM call handles none of its errors, so that the synchronisation retries it as a whole. |
| `routes/route-record-sync-error.camel.yaml` | route `record-sync-error`: Keeps the contact that could not be sent, and why, for someone to look at and send again. |
| `routes/route-sync-contacts.camel.yaml` | route `sync-contacts`: On each run, reads the customers changed since the last position, sends them to the CRM at a pace it accepts, then moves the position past the batch. |
| `routes/route-upsert-contact.camel.yaml` | route `upsert-contact`: Creates or updates one contact in the CRM, by its id in the customer database, so that sending it twice changes nothing. |
| `mapping/crm-contact.jsonata` | JSONata mapping |
| `db/migration/V1__sync_state.sql` | Flyway migration, run at start-up |
| `application.properties` | configuration, every value overridable per environment |

### Error handling

| what happens | what the route does |
|---|---|
| the CRM answers 429 or 5xx | retried `crm.max-redeliveries` times with a doubling delay; the HTTP client already retries one 429/503 by itself |
| still failing | the contact goes to `sync_errors` with the reason and the row; the batch carries on |
| the CRM refuses the contact (422…) | to `sync_errors` at once, with the CRM's answer |
| the database is unreachable | the run fails and the position does not move; the next run starts from the same place |

The position moves past the whole batch, contacts in error included. They are
in `sync_errors` (`resolved_at` null), to be fixed and sent again by changing
their row, which gives them a new `updated_at`.

#### Why a pair (updated_at, id)

A single timestamp skips rows. When two customers changed in the same millisecond
fall on both sides of a batch limit, the second is never read. Comparing the pair
`(updated_at, id)` and ordering by it reads every row once.

#### Upsert by external id

The contact is written to `PUT /contacts/external/{external_id}`, which creates
or updates it. Sending a contact twice, after a retry or a replay, changes
nothing.

### Configuration

| property | default | what it is |
|---|---|---|
| `sync.period` / `sync.delay` | `300000` / `10000` | ms between runs, before the first |
| `sync.batch-size` | `200` | customers read per run |
| `crm.url` / `crm.token` | `https://api.crm.example/crm/v1` / `${CRM_TOKEN}` | CRM API |
| `crm.max-calls-per-second` | `5` | throttle |
| `crm.max-redeliveries` / `crm.redelivery-delay` | `3` / `2000` | retries |
| `quarkus.datasource.jdbc.url` / `username` / `password` | `…/customers` / `sync` / `${DB_PASSWORD}` | customer database |

Flyway creates `sync_state` and `sync_errors` next to the existing `customers`
table (`baseline-on-migrate`, baseline version 0, since the schema is not empty).
The template expects `customers(id, external_id, email, full_name, phone,
updated_at)`; change the query and the mapping to your columns.

### Deploying on RMIA Platform

Create the integration from this template, point it at the customer database
(password in Secret Manager as `DB_PASSWORD`), keep the CRM token as `CRM_TOKEN`,
and run a single replica, so that two runs never read the same batch.

## How to use

Every RMIA template is used the same way. A repository is created from it, adapted, then deployed as an integration whose settings — properties, secrets, storage, replicas — are given per environment. Only the values differ, listed below.

### Create the project

1. In **Integration Fabric**, go to **Integrations**, create a repository and choose **Create routes from template**.
2. In **Template Selection**, search for *Customer Database to CRM Sync*, or filter on the **RMIA** source, and select it. **What's included** lists what it brings.
3. In **Repo Configuration**, name the repository after what it will do in your company — `customers-to-crm-sync`, not `contacts-db-to-crm` — then create. The Web IDE opens on it.
4. Adapt the routes to your systems if needed. The files and their roles are listed on the [Home](#how-it-works) page. Commit.

The repository is a copy, so later changes to the template do not reach it.

### Before the first deployment

- **Secrets** — a stored configuration in Secret Manager holding `DB_PASSWORD`, `CRM_TOKEN`, available in the environment.
- **Network** — the systems the integration calls reachable from the environment, through a private link for a system inside the company network.

### Deploy it

1. In **Runtime Manager**, go to **Integrations**, choose **Create Integration**, set **Source mode** to **Git** and choose the repository, then a branch in development or a release in test and production.
2. Turn **Expose HTTP Endpoint** off — this integration answers no HTTP call except its health checks — then create.
3. Choose **Bind to environment**.
4. Under **Add Capability**, **Configuration**, add a property file holding the values of the table below for this environment.
5. Under **Add Capability**, **Environment**, add one line per secret, read from the stored configuration — `DB_PASSWORD=secret:<configuration>/<key>`, `CRM_TOKEN=secret:<configuration>/<key>`.
6. In **Overview**, open the **Scaling** tab and set the replicas — one, because two runs would read the same batch.
7. Choose **Apply changes**. The environment builds the image from the repository and starts the integration.

A property changed later is applied when the integration restarts; with **Hot Reload** on, a change of the property file restarts it.

### Properties

The values in `application.properties` are defaults for running the project locally. In an environment, each is overridden by the property file of the integration, so write there only what differs.

| property | default | definition | explanation | how to change it |
|---|---|---|---|---|
| `sync.period` | `300000` | Milliseconds between two runs. | — | Property file of the integration; the default suits most cases |
| `sync.delay` | `10000` | Milliseconds before the first run after start-up. | — | Property file of the integration; the default suits most cases |
| `sync.batch-size` | `200` | Customers read per run. | With `crm.max-calls-per-second`, sets how long a run lasts. For example, 200 at 5 per second is 40 s. | Property file of the integration; the default suits most cases |
| `crm.url` | `https://api.crm.example/crm/v1` | Base address of the CRM API. | The routes add the paths of the API (`/contacts`, `/leads`, `/deals`) to it. | Property file of the integration, one per environment |
| `crm.token` | `${CRM_TOKEN:}` | Bearer token of the CRM API. | Sent as `Authorization: Bearer`. A CRM that issues OAuth tokens needs a token refreshed outside the integration, or a call to its token endpoint added before each call. | Stored configuration in Secret Manager, given to the integration as the environment variable `CRM_TOKEN` |
| `crm.max-calls-per-second` | `5` | Rate the CRM is called at. | Under the rate limit of the CRM plan, leaving room for its other users. | Property file of the integration; the default suits most cases |
| `crm.max-redeliveries` | `3` | Retries of a contact the CRM cannot take now. | After them, the contact goes to `sync_errors`. | Property file of the integration; the default suits most cases |
| `crm.redelivery-delay` | `2000` | Milliseconds before the first retry, doubled each time. | — | Property file of the integration; the default suits most cases |
| `quarkus.datasource.jdbc.url` | `jdbc:postgresql://localhost:5432/customers` | JDBC address of the database. | `jdbc:postgresql://<host>:<port>/<database>`; add `?sslmode=require` for a database that requires TLS. | Property file of the integration, one per environment |
| `quarkus.datasource.username` | `sync` | Database user. | The user needs the rights the migrations and the queries use, enough to create the tables once, then read and write them. | Property file of the integration, one per environment |
| `quarkus.datasource.password` | `${DB_PASSWORD:}` | Password of the database user. | Read from the environment, never written in the file. | Stored configuration in Secret Manager, given to the integration as the environment variable `DB_PASSWORD` |
| `quarkus.flyway.migrate-at-start` | `true` | Applies the migrations of `db/migration` at start-up. | Creates the tables the routes use, and upgrades them when a new migration is added. Set it to `false` only when a DBA applies the migrations. | Property file of the integration; the default suits most cases |

#### Properties of the project

Kept as they are; listed so that their role is known.

| property | value | definition | explanation |
|---|---|---|---|
| `camel.main.routes-include-pattern` | `classpath:routes/*.camel.yaml` | Files Camel loads as routes. | Every `routes/*.camel.yaml` file is loaded; a route written elsewhere is ignored. |
| `quarkus.datasource.db-kind` | `postgresql` | Kind of database. | The driver and the migrations are written for PostgreSQL. |
| `quarkus.datasource.devservices.enabled` | `false` | Stops Quarkus from starting a database container of its own in dev mode. | The integration always uses the database it is given. |
| `quarkus.flyway.baseline-on-migrate` | `true` | Accepts a database that already has tables. | The customer tables exist before the integration, so Flyway starts its history next to them instead of refusing the schema. |
| `quarkus.flyway.baseline-version` | `0` | Version given to the existing schema. | `0`, so that the migration `V1` of the template still runs. |
| `quarkus.otel.metrics.enabled` | `true` | Exports the metrics through OpenTelemetry. | RMIA Observe reads the route and JVM metrics from there. |

### Changing more than a value

- **A system, a path, a mapping** — change the route or the mapping file in the repository, commit, and apply a new build, because a property changes a value and leaves the flow as it is.
- **A property of your own** — add it to `application.properties` with a default, read it as `{{name}}` in a route, and set it per environment like the others.
- **A Camel component option** — any `camel.component.<component>.<option>` written in the property file configures that component, without changing the routes.
- **The error handling** — in the `configuration-*.camel.yaml` files, which set the exceptions retried, their number and delay, and where a message goes after them.

## Enterprise use cases

The template keeps a SaaS CRM in step with the database that is the reference for customers, at the pace the CRM API allows.

### Customers of a billing system to the CRM (energy, telecom)

The billing system holds every customer and contract; sales and service work in a SaaS CRM that must show the same addresses, phones and contract status.

| Role | System | Hosting | Protocol |
|---|---|---|---|
| Source | Billing database | On-premise, legacy application | JDBC (PostgreSQL), through a private link |
| CRM | Salesforce, HubSpot or Dynamics 365 | SaaS | HTTPS, REST, upsert by external id |

- **Adapt** — the query to the billing tables, the mapping to the CRM fields, the external id field created in the CRM.
- **Why this template** — a customer the CRM refuses lands in `sync_errors` with the reason; the night's other changes still reach the CRM.

### Members of an association or a mutual (non-profit, insurance)

The membership management application is the reference for members; the CRM is used for campaigns and member service.

| Role | System | Hosting | Protocol |
|---|---|---|---|
| Source | Membership database | Hosted application, PostgreSQL | JDBC |
| CRM | CRM | SaaS | HTTPS, REST |

- **Adapt** — `sync.period` to an hour; the mapping of membership status to a CRM field.

### Accounts of a B2B e-commerce platform (wholesale)

Professional customers register on the e-commerce platform; account managers need them in the CRM.

| Role | System | Hosting | Protocol |
|---|---|---|---|
| Source | E-commerce database | Cloud, managed PostgreSQL | JDBC, TLS |
| CRM | CRM | SaaS | HTTPS, REST |

- **Adapt** — accounts and contacts as two objects of the CRM, with a second upsert route for the account.

### When it does not fit

- If the changes must reach the CRM within seconds, capture them with [`cdc-postgres-to-kafka`](/projects/templates/cdc-postgres-to-kafka), then deliver with [`kafka-to-https`](/projects/templates/kafka-to-https).
- The CRM must also write back to the database. A two-way sync needs conflict rules this template does not have.
