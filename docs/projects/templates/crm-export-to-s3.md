---
title: "Nightly CRM Export to S3"
sidebar_label: "Nightly CRM Export to S3"
description: "Nightly paginated CRM export to S3 as JSON Lines, date-partitioned, with cron schedule, loop over pages, page retries, nothing written on failure."
keywords: ["apache camel", "camel yaml dsl", "integration template", "crm", "s3", "export", "scheduler", "pagination"]
---

Nightly paginated CRM export to S3 as JSON Lines with a cron schedule, a loop, page retries and all-or-nothing writes.

Template `crm-export-to-s3` of the [RMIA Template Reference](/projects/template-catalog), category **CRM**. To start a repository from it, see [Create from a template](/projects/tasks/create-from-a-template).

## How it works

Analytics, the data warehouse or a backup need the CRM's contacts every day. The
export reads them page by page on a schedule, retries a page the CRM cannot give
now, and writes one JSON Lines file per run in S3, in a date partition the data
platform can read. A run that cannot read every page writes nothing, so that a
partial file is never taken for a complete one.

### Files

Under `src/main/resources`, one file per route, error handling configuration and REST contract, all loaded by `camel.main.routes-include-pattern = classpath:routes/*.camel.yaml`.

| file | what it holds |
|---|---|
| `routes/configuration-export-failures.camel.yaml` | error handling `export-failures`: A page the CRM cannot give now is asked again with an exponential back-off; when it still cannot, the export is abandoned and nothing is written, r... |
| `routes/configuration-failures-go-to-the-caller.camel.yaml` | error handling `failures-go-to-the-caller`: Reading a page handles none of its errors, so that the export retries that page. |
| `routes/route-export-contacts.camel.yaml` | route `export-contacts`: Every night, reads every contact of the CRM page by page and writes them as one JSON Lines file in S3, partitioned by date. |
| `routes/route-fetch-page.camel.yaml` | route `fetch-page`: Reads one page of contacts. |
| `mapping/page-to-lines.jsonata` | JSONata mapping |
| `application.properties` | configuration, every value overridable per environment |

### Error handling

| what happens | what the route does |
|---|---|
| a page answers 429 or 503 once | the HTTP client retries it once by itself |
| a page keeps failing, or the CRM is unreachable | that page is retried `crm.max-redeliveries` times with a doubling delay, the pages read are kept; then `export.failed` and nothing is written |
| the CRM refuses a page (other 4xx) | `export.failed` at once, nothing written |
| the CRM keeps saying there is more | the loop stops at `export.max-pages`, logged `export.page_limit` |
| no contact at all | `export.empty`, no file |

The next run starts from the first page again, because an export is a snapshot, not an
increment. In the tests, a page failing once was read on the second try and the three
contacts written; an unreachable CRM gave four attempts and no file.

### The file

```
exports/contacts/date=2026-11-26/contacts-021000.jsonl
{"id":"CRM-C-1","email":"a@firefly.example","name":"Ada"}
{"id":"CRM-C-2","email":"b@acme.example","name":"Bob"}
```

One contact per line, as the CRM gave it. `date=` partitions are read as a
column by Athena, Spark, Trino or BigQuery external tables.

#### Held in memory until the end

The lines are kept in memory until the last page, which is what makes the export
all-or-nothing. For millions of contacts, write each page as a part of a
multipart upload, or to a file on a volume, and keep the final rename as the
moment the export becomes visible.

### Configuration

| property | default | what it is |
|---|---|---|
| `export.cron` | `0 0 2 * * ?` | Quartz cron (seconds, minutes, hours, day, month, weekday) |
| `export.page-size` | `100` | contacts per page |
| `export.max-pages` | `10000` | safety limit |
| `crm.url` / `crm.token` | `https://api.crm.example/crm/v1` / `${CRM_TOKEN}` | CRM API |
| `crm.max-redeliveries` / `crm.redelivery-delay` | `3` / `5000` | retries of a page |
| `s3.region`, `s3.access-key`, `s3.secret-key` | `eu-west-3`, `${S3_ACCESS_KEY}`, `${S3_SECRET_KEY}` | S3 access |
| `s3.override-endpoint` / `s3.endpoint` / `s3.force-path-style` | `false` / AWS / `false` | for an S3-compatible store |
| `s3.bucket` | `crm-exports` | destination bucket |

### Things worth knowing

- The page number is `CamelLoopIndex`, which the `loop` sets on each turn. It
  does not exist before the first turn, so it cannot be part of the loop's own
  condition; the page limit is checked inside the loop.

### Deploying on RMIA Platform

Create the integration from this template, keep the CRM token and the S3 keys
in Secret Manager, and run a single replica. Quartz is not clustered here, and
two replicas would each run the export.

## How to use

Every RMIA template is used the same way. A repository is created from it, adapted, then deployed as an integration whose settings — properties, secrets, storage, replicas — are given per environment. Only the values differ, listed below.

### Create the project

1. In **Integration Fabric**, go to **Integrations**, create a repository and choose **Create routes from template**.
2. In **Template Selection**, search for *Nightly CRM Export to S3*, or filter on the **RMIA** source, and select it. **What's included** lists what it brings.
3. In **Repo Configuration**, name the repository after what it will do in your company — `crm-nightly-export`, not `crm-export-to-s3` — then create. The Web IDE opens on it.
4. Adapt the routes to your systems if needed. The files and their roles are listed on the [Home](#how-it-works) page. Commit.

The repository is a copy, so later changes to the template do not reach it.

### Before the first deployment

- **Secrets** — a stored configuration in Secret Manager holding `CRM_TOKEN`, `S3_ACCESS_KEY`, `S3_SECRET_KEY`, available in the environment.
- **Buckets** — the buckets named by `s3.bucket`, and an account that can read and write them.
- **Network** — the systems the integration calls reachable from the environment, through a private link for a system inside the company network.

### Deploy it

1. In **Runtime Manager**, go to **Integrations**, choose **Create Integration**, set **Source mode** to **Git** and choose the repository, then a branch in development or a release in test and production.
2. Turn **Expose HTTP Endpoint** off — this integration answers no HTTP call except its health checks — then create.
3. Choose **Bind to environment**.
4. Under **Add Capability**, **Configuration**, add a property file holding the values of the table below for this environment.
5. Under **Add Capability**, **Environment**, add one line per secret, read from the stored configuration — `CRM_TOKEN=secret:<configuration>/<key>`, `S3_ACCESS_KEY=secret:<configuration>/<key>`, `S3_SECRET_KEY=secret:<configuration>/<key>`.
6. In **Overview**, open the **Scaling** tab and set the replicas — one, because each replica would run the export.
7. Choose **Apply changes**. The environment builds the image from the repository and starts the integration.

A property changed later is applied when the integration restarts; with **Hot Reload** on, a change of the property file restarts it.

### Properties

The values in `application.properties` are defaults for running the project locally. In an environment, each is overridden by the property file of the integration, so write there only what differs.

| property | default | definition | explanation | how to change it |
|---|---|---|---|---|
| `export.cron` | `0 0 2 * * ?` | When the export runs, as a Quartz cron expression. | The six fields are seconds, minutes, hours, day of month, month and day of week; `0 0 2 * * ?` is every day at 02:00, in the time zone of the runtime. | Property file of the integration, one per environment |
| `export.page-size` | `100` | Contacts per page. | Within the largest page the CRM API accepts. | Property file of the integration; the default suits most cases |
| `export.max-pages` | `10000` | Safety limit on the pages read. | Stops a CRM that always says there is more. | Property file of the integration; the default suits most cases |
| `crm.url` | `https://api.crm.example/crm/v1` | Base address of the CRM API. | The routes add the paths of the API (`/contacts`, `/leads`, `/deals`) to it. | Property file of the integration, one per environment |
| `crm.token` | `${CRM_TOKEN:}` | Bearer token of the CRM API. | Sent as `Authorization: Bearer`. A CRM that issues OAuth tokens needs a token refreshed outside the integration, or a call to its token endpoint added before each call. | Stored configuration in Secret Manager, given to the integration as the environment variable `CRM_TOKEN` |
| `crm.max-redeliveries` | `3` | Retries of a page that failed for now. | After them, the export stops and nothing is written. | Property file of the integration; the default suits most cases |
| `crm.redelivery-delay` | `5000` | Milliseconds before the first retry, doubled each time. | — | Property file of the integration; the default suits most cases |
| `s3.region` | `eu-west-3` | AWS region of the buckets. | For an S3-compatible store, any region the store accepts. | Property file of the integration, one per environment |
| `s3.access-key` | `${S3_ACCESS_KEY:}` | Access key of the S3 account. | Read from the environment, never written in the file. | Stored configuration in Secret Manager, given to the integration as the environment variable `S3_ACCESS_KEY` |
| `s3.secret-key` | `${S3_SECRET_KEY:}` | Secret key of the S3 account. | Read from the environment, never written in the file. | Stored configuration in Secret Manager, given to the integration as the environment variable `S3_SECRET_KEY` |
| `s3.override-endpoint` | `false` | Uses `s3.endpoint` instead of the AWS address. | `true` for MinIO, Ceph, Scaleway, OVHcloud or another S3-compatible store. | Property file of the integration, one per environment |
| `s3.endpoint` | `https://s3.eu-west-3.amazonaws.com` | Address of the S3 store. | Read only when `s3.override-endpoint` is `true`. | Property file of the integration, one per environment |
| `s3.force-path-style` | `false` | Addresses buckets as `<endpoint>/<bucket>` instead of `<bucket>.<endpoint>`. | `true` for most S3-compatible stores. | Property file of the integration, one per environment |
| `s3.bucket` | `crm-exports` | Bucket the export is written to. | Keys are `exports/contacts/date=YYYY-MM-DD/contacts-HHmmss.jsonl`. | Property file of the integration, one per environment |

#### Properties of the project

Kept as they are; listed so that their role is known.

| property | value | definition | explanation |
|---|---|---|---|
| `camel.main.routes-include-pattern` | `classpath:routes/*.camel.yaml` | Files Camel loads as routes. | Every `routes/*.camel.yaml` file is loaded; a route written elsewhere is ignored. |
| `quarkus.otel.metrics.enabled` | `true` | Exports the metrics through OpenTelemetry. | RMIA Observe reads the route and JVM metrics from there. |

### Changing more than a value

- **A system, a path, a mapping** — change the route or the mapping file in the repository, commit, and apply a new build, because a property changes a value and leaves the flow as it is.
- **A property of your own** — add it to `application.properties` with a default, read it as `{{name}}` in a route, and set it per environment like the others.
- **A Camel component option** — any `camel.component.<component>.<option>` written in the property file configures that component, without changing the routes.
- **The error handling** — in the `configuration-*.camel.yaml` files, which set the exceptions retried, their number and delay, and where a message goes after them.

## Enterprise use cases

The template copies the whole content of a SaaS application, page by page, into the company's own storage, as complete files only.

### CRM contacts to the data lake (any industry)

Analysts join CRM data with sales and support data in the data lake. The CRM offers a paginated API, no export to the company's storage.

| Role | System | Hosting | Protocol |
|---|---|---|---|
| Source | CRM REST API | SaaS | HTTPS, JSON, paginated, bearer token |
| Target | Data lake bucket, read by Athena, Spark or Trino | AWS S3 | S3 API |

- **Adapt** — the page parameters of the CRM (`page`/`size`, `offset`/`limit`, or a cursor), the fields kept in `page-to-lines.jsonata`.
- **Why this template** — a night when the CRM fails produces no file rather than a partial one that the reports would take for complete.

### Backup of a SaaS application's data (regulated industries)

Regulators and the company's own policy require a copy of customer records outside the SaaS vendor, kept for years.

| Role | System | Hosting | Protocol |
|---|---|---|---|
| Source | SaaS API (CRM, helpdesk, HR system) | SaaS | HTTPS, JSON |
| Target | Archive bucket with object lock | S3-compatible storage, on-premise or European provider | S3 API |

- **Adapt** — `s3.override-endpoint` and path style for the on-premise store; one integration per object type exported.

### Daily product catalogue extract for partners (retail)

Marketplaces and affiliates fetch the catalogue every morning from a bucket the retailer shares with them.

| Role | System | Hosting | Protocol |
|---|---|---|---|
| Source | Product information management API | SaaS | HTTPS, JSON |
| Target | Shared bucket | S3 | S3 API, read access for partners |

- **Adapt** — `export.cron` to 05:00, the key without time so that partners always read the same file of the day.

### When it does not fit

- With millions of records, write each page as part of a multipart upload rather than holding the export in memory.
- When only the changes are wanted, make an incremental export on a modification date, as [`contacts-db-to-crm`](/projects/templates/contacts-db-to-crm) reads its source.
