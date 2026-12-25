---
title: "Partner Files from S3, per Warehouse"
sidebar_label: "Partner Files from S3, per Warehouse"
description: "Partner CSV files from S3 with every row checked, bad files quarantined whole, stock movements aggregated per warehouse over a window."
keywords: ["apache camel", "camel yaml dsl", "integration template", "s3", "csv", "aggregator", "quarantine", "file-transfer"]
---

Partner files from S3, aggregated per warehouse, with a quarantine bucket.

Template `partner-files-s3` of the [RMIA Template Reference](/projects/template-catalog), category **Files and transfers**. To start a repository from it, see [Create from a template](/projects/tasks/create-from-a-template).

## How it works

Partners drop stock movement files (CSV) in a bucket. Each file is checked row by
row. One bad row and the whole file is set aside, since a partial import of a
partner's file is worse than none. The rows of valid files, whichever partner
sent them, are gathered per warehouse and written as one summary per warehouse
and per window.

### Files

Under `src/main/resources`, one file per route, error handling configuration and REST contract, all loaded by `camel.main.routes-include-pattern = classpath:routes/*.camel.yaml`.

| file | what it holds |
|---|---|
| `routes/route-aggregate-by-warehouse.camel.yaml` | route `aggregate-by-warehouse`: Gathers the movements of each warehouse, whichever partner sent them, and writes one summary per warehouse when the window closes or enough movemen... |
| `routes/route-pick-up-partner-files.camel.yaml` | route `pick-up-partner-files`: Reads each stock movement file partners drop in the bucket. |
| `mapping/movements.jsonata` | JSONata mapping |
| `mapping/warehouse-summary.jsonata` | JSONata mapping |
| `application.properties` | configuration, every value overridable per environment |

### Error handling

| what is wrong | what happens |
|---|---|
| a quantity is not a whole number, a column is empty | the whole file goes to the quarantine bucket under the same key; `file.quarantined` gives the line and the reason |
| the file is not a CSV with the expected header | same |
| S3 is unreachable | the file stays in the drop bucket and is read again at the next poll |

Moving a file back from quarantine to the drop bucket processes it again.

#### The aggregation is in memory

The movements waiting for their window are held in memory, so a restart within a
window loses them, although their files were already removed from the drop
bucket. Where that matters, give the `aggregate` a persistent
`aggregationRepository` (JDBC), or shorten the window.

### The file

```csv
partnerId,warehouse,sku,quantity
P-01,PAR-1,SKU-1,10
P-01,PAR-1,SKU-2,-3
```

A negative quantity is a stock decrease.

### Configuration

| property | default | what it is |
|---|---|---|
| `s3.region` | `eu-west-3` | AWS region |
| `s3.access-key` / `s3.secret-key` | `${S3_ACCESS_KEY}` / `${S3_SECRET_KEY}` | credentials |
| `s3.override-endpoint` / `s3.endpoint` / `s3.force-path-style` | `false` / AWS / `false` | set them for MinIO, Ceph or another S3-compatible store |
| `s3.bucket.drop` / `s3.bucket.quarantine` / `s3.bucket.results` | `partner-drop` / `partner-quarantine` / `partner-results` | buckets |
| `s3.poll-delay` | `10000` | ms between reads of the drop bucket |
| `aggregate.window-ms` | `60000` | a warehouse summary is written this long after its first movement |
| `aggregate.max-movements` | `1000` | or as soon as it holds this many |

### Things worth knowing

- The S3 headers of a file (its length among them) are dropped before a summary
  is written; otherwise the summary is cut to the length of the file it came from.
- `$error()` in a JSONata mapping stops the exchange with its message, which is
  how one bad row refuses the whole file.

### Deploying on RMIA Platform

Create the integration from this template, keep the S3 keys in Secret Manager as
`S3_ACCESS_KEY` and `S3_SECRET_KEY`, and run a single replica, because two consumers
would split the same window between them.

## How to use

Every RMIA template is used the same way. A repository is created from it, adapted, then deployed as an integration whose settings — properties, secrets, storage, replicas — are given per environment. Only the values differ, listed below.

### Create the project

1. In **Integration Fabric**, go to **Integrations**, create a repository and choose **Create routes from template**.
2. In **Template Selection**, search for *Partner Files from S3, per Warehouse*, or filter on the **RMIA** source, and select it. **What's included** lists what it brings.
3. In **Repo Configuration**, name the repository after what it will do in your company — `carrier-stock-files`, not `partner-files-s3` — then create. The Web IDE opens on it.
4. Adapt the routes to your systems if needed. The files and their roles are listed on the [Home](#how-it-works) page. Commit.

The repository is a copy, so later changes to the template do not reach it.

### Before the first deployment

- **Secrets** — a stored configuration in Secret Manager holding `S3_ACCESS_KEY`, `S3_SECRET_KEY`, available in the environment.
- **Buckets** — the buckets named by `s3.bucket.drop`, `s3.bucket.quarantine`, `s3.bucket.results`, and an account that can read and write them.
- **Network** — the systems the integration calls reachable from the environment, through a private link for a system inside the company network.

### Deploy it

1. In **Runtime Manager**, go to **Integrations**, choose **Create Integration**, set **Source mode** to **Git** and choose the repository, then a branch in development or a release in test and production.
2. Turn **Expose HTTP Endpoint** off — this integration answers no HTTP call except its health checks — then create.
3. Choose **Bind to environment**.
4. Under **Add Capability**, **Configuration**, add a property file holding the values of the table below for this environment.
5. Under **Add Capability**, **Environment**, add one line per secret, read from the stored configuration — `S3_ACCESS_KEY=secret:<configuration>/<key>`, `S3_SECRET_KEY=secret:<configuration>/<key>`.
6. In **Overview**, open the **Scaling** tab and set the replicas — one, because two would split a window.
7. Choose **Apply changes**. The environment builds the image from the repository and starts the integration.

A property changed later is applied when the integration restarts; with **Hot Reload** on, a change of the property file restarts it.

### Properties

The values in `application.properties` are defaults for running the project locally. In an environment, each is overridden by the property file of the integration, so write there only what differs.

| property | default | definition | explanation | how to change it |
|---|---|---|---|---|
| `s3.region` | `eu-west-3` | AWS region of the buckets. | For an S3-compatible store, any region the store accepts. | Property file of the integration, one per environment |
| `s3.access-key` | `${S3_ACCESS_KEY:}` | Access key of the S3 account. | Read from the environment, never written in the file. | Stored configuration in Secret Manager, given to the integration as the environment variable `S3_ACCESS_KEY` |
| `s3.secret-key` | `${S3_SECRET_KEY:}` | Secret key of the S3 account. | Read from the environment, never written in the file. | Stored configuration in Secret Manager, given to the integration as the environment variable `S3_SECRET_KEY` |
| `s3.override-endpoint` | `false` | Uses `s3.endpoint` instead of the AWS address. | `true` for MinIO, Ceph, Scaleway, OVHcloud or another S3-compatible store. | Property file of the integration, one per environment |
| `s3.endpoint` | `https://s3.eu-west-3.amazonaws.com` | Address of the S3 store. | Read only when `s3.override-endpoint` is `true`. | Property file of the integration, one per environment |
| `s3.force-path-style` | `false` | Addresses buckets as `<endpoint>/<bucket>` instead of `<bucket>.<endpoint>`. | `true` for most S3-compatible stores. | Property file of the integration, one per environment |
| `s3.bucket.drop` | `partner-drop` | Bucket the partners write to. | A file read is removed from it. | Property file of the integration, one per environment |
| `s3.bucket.quarantine` | `partner-quarantine` | Bucket of the refused files. | Same key as in the drop bucket; moving a file back processes it again. | Property file of the integration, one per environment |
| `s3.bucket.results` | `partner-results` | Bucket of the summaries. | Keys are `warehouse=<w>/<time>-<id>.json`. | Property file of the integration, one per environment |
| `s3.poll-delay` | `10000` | Milliseconds between two reads of the drop bucket. | — | Property file of the integration; the default suits most cases |
| `aggregate.window-ms` | `60000` | Milliseconds a warehouse summary gathers movements. | The window is held in memory, so a restart within it loses the movements waiting. | Property file of the integration; the default suits most cases |
| `aggregate.max-movements` | `1000` | Movements after which a summary is written before the end of its window. | — | Property file of the integration; the default suits most cases |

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

The template takes files dropped by many partners in one bucket, refuses a wrong file whole, and turns the rest into one summary per key — here per warehouse.

### Stock movements from third-party logistics providers (retail)

A retailer works with several 3PLs. Each drops a CSV of stock movements in the retailer's bucket every few minutes. Replenishment wants one net movement per warehouse and article, not dozens of files.

| Role | System | Hosting | Protocol |
|---|---|---|---|
| Source | Drop bucket, one prefix per 3PL | AWS S3 | S3 API, an access key per partner |
| Target | Results bucket, read by the replenishment engine | AWS S3 | S3 API |

- **Adapt** — the column names in `movements.jsonata`; a bucket policy that lets each partner write only its prefix.
- **Why this template** — a 3PL's file with a bad quantity is quarantined whole, so stock is never half-updated from it.

### Sales from franchise stores (restaurants, franchises)

Each franchise's point-of-sale system exports its sales of the day to an S3-compatible bucket of the franchisor, hosted at a European provider.

| Role | System | Hosting | Protocol |
|---|---|---|---|
| Source | Point-of-sale exports | Store, SaaS POS | files to S3-compatible storage |
| Target | Results bucket, read by finance | OVHcloud or Scaleway object storage | S3 API, path style |

- **Adapt** — `s3.override-endpoint`, `s3.endpoint`, `s3.force-path-style`; the aggregation key changed from warehouse to store.

### Readings from agricultural sensors (agriculture, IoT)

Sensor gateways upload batches of readings as CSV; agronomists want one summary per field each hour.

| Role | System | Hosting | Protocol |
|---|---|---|---|
| Source | Gateway uploads | Field, cellular network | HTTPS upload to S3 |
| Target | Summaries bucket | S3 | S3 API |

- **Adapt** — `aggregate.window-ms` to an hour, the correlation on the field, a persistent aggregation repository since the window is long.

### When it does not fit

- To load each line on its own, with bad lines set aside, see [`csv-to-database`](/projects/templates/csv-to-database).
- When the files must only be moved, see [`sftp-to-sftp`](/projects/templates/sftp-to-sftp).
