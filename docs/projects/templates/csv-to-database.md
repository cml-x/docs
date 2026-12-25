---
title: "CSV Files to PostgreSQL"
sidebar_label: "CSV Files to PostgreSQL"
description: "Loads CSV files into PostgreSQL line by line, with JSONata typing, Flyway schema, rejected lines set aside and unreadable files moved to .failed."
keywords: ["apache camel", "camel yaml dsl", "integration template", "csv", "database", "postgresql", "file", "jsonata"]
---

CSV files loaded into PostgreSQL, line by line, with rejects set aside.

Template `csv-to-database` of the [RMIA Template Reference](/projects/template-catalog), category **Files and transfers**. To start a repository from it, see [Create from a template](/projects/tasks/create-from-a-template).

## How it works

Order exports arrive as CSV files in a directory. Each file is read once, its
rows become typed order lines, and each line is inserted in the `order_lines`
table. The database's own constraints decide what is acceptable. A line it
refuses is written to a rejects file, and the rest of the file is still loaded.

### Files

Under `src/main/resources`, one file per route, error handling configuration and REST contract, all loaded by `camel.main.routes-include-pattern = classpath:routes/*.camel.yaml`.

| file | what it holds |
|---|---|
| `routes/route-csv-to-database.camel.yaml` | route `csv-to-database`: Picks up each CSV order export, turns its rows into typed order lines and inserts them; a line the database refuses is set aside, a file that canno... |
| `mapping/order-lines.jsonata` | JSONata mapping |
| `db/migration/V1__order_lines.sql` | Flyway migration, run at start-up |
| `data/orders.csv` | sample input, not read by the routes |
| `application.properties` | configuration, every value overridable per environment |

### Error handling, at three levels

| what is wrong | example | what happens |
|---|---|---|
| a value is not a number | `quantity` = `two` | JSONata fails, **nothing** from the file is inserted, the file moves to `.failed` |
| the database refuses a line | quantity `0`, negative price, the same line twice | that line goes to `<file>.rejected.jsonl`, the others are inserted, the file moves to `.done` |
| the database is down | connection refused | the exchange fails, the file moves to `.failed`; put it back to retry |

The constraints that refuse lines are in the migration:

```sql
quantity    integer        not null check (quantity > 0),
unit_price  numeric(12, 2) not null check (unit_price >= 0),
unique (source_file, order_id, sku)
```

The `unique` constraint also makes a file safe to load twice, since the second time
every line is a duplicate and lands in the rejects file.

Lines are inserted one by one, without a transaction around the file, so when the
database fails half-way, the lines before are kept. Load the file again after
the fix; the duplicates are rejected, the missing lines are inserted.

### The CSV

```csv
orderId,customer,sku,quantity,unitPrice
SO-4821,Firefly,0406654608,2,34.45
```

A sample is in `src/main/resources/data/orders.csv`. It is not what the route
reads. The `file:` endpoint reads the filesystem, so copy it into
`csv.input.dir`, or mount a volume there.

### Configuration

| property | default | what it is |
|---|---|---|
| `csv.input.dir` | `/deployments/data` | directory polled for `*.csv` |
| `csv.rejected.dir` | `/deployments/data/rejected` | where `<file>.rejected.jsonl` is written |
| `csv.poll.delay` | `10000` | ms between polls of the directory |
| `quarkus.datasource.jdbc.url` | `jdbc:postgresql://localhost:5432/orders` | database |
| `quarkus.datasource.username` | `orders` | user |
| `quarkus.datasource.password` | `${DB_PASSWORD:}` | read from the `DB_PASSWORD` environment variable |
| `quarkus.flyway.migrate-at-start` | `true` | creates and upgrades the table at start-up |

### Things worth knowing

- **A list of maps for the SQL component.** `:#name` parameters are read from
  the body when it is a `Map`; `:#${…}` evaluates an expression, here the file
  name kept in a property.
- **`CamelSplitSize` exists only on the split pieces**, not on the message after
  the split; the summary is logged from inside the split, on the last piece.
- **`trim: false`** on the `simple` that adds the newline to a rejected line.
  Expressions are trimmed by default, and the lines would run together.
- **`readLock: changed`** waits until a file stops growing before reading it.

### Deploying on RMIA Platform

Create the integration from this template, mount a volume at `csv.input.dir`
(Storages in Runtime Manager), set the database URL for each environment, and
keep the password in Secret Manager, given to the integration as `DB_PASSWORD`.

## How to use

Every RMIA template is used the same way. A repository is created from it, adapted, then deployed as an integration whose settings — properties, secrets, storage, replicas — are given per environment. Only the values differ, listed below.

### Create the project

1. In **Integration Fabric**, go to **Integrations**, create a repository and choose **Create routes from template**.
2. In **Template Selection**, search for *CSV Files to PostgreSQL*, or filter on the **RMIA** source, and select it. **What's included** lists what it brings.
3. In **Repo Configuration**, name the repository after what it will do in your company — `price-list-loader`, not `csv-to-database` — then create. The Web IDE opens on it.
4. Adapt the routes to your systems if needed. The files and their roles are listed on the [Home](#how-it-works) page. Commit.

The repository is a copy, so later changes to the template do not reach it.

### Before the first deployment

- **Secrets** — a stored configuration in Secret Manager holding `DB_PASSWORD`, available in the environment.
- **Storage** — a volume for `csv.input.dir`, where the files are dropped.
- **Network** — the systems the integration calls reachable from the environment, through a private link for a system inside the company network.

### Deploy it

1. In **Runtime Manager**, go to **Integrations**, choose **Create Integration**, set **Source mode** to **Git** and choose the repository, then a branch in development or a release in test and production.
2. Turn **Expose HTTP Endpoint** off — this integration answers no HTTP call except its health checks — then create.
3. Choose **Bind to environment**.
4. Under **Add Capability**, **Configuration**, add a property file holding the values of the table below for this environment.
5. Under **Add Capability**, **Environment**, add one line per secret, read from the stored configuration — `DB_PASSWORD=secret:<configuration>/<key>`.
6. Under **Add Capability**, **Volumes**, mount the volume at `csv.input.dir`.
7. In **Overview**, open the **Scaling** tab and set the replicas — one, because the volume is read by one instance.
8. Choose **Apply changes**. The environment builds the image from the repository and starts the integration.

A property changed later is applied when the integration restarts; with **Hot Reload** on, a change of the property file restarts it.

### Properties

The values in `application.properties` are defaults for running the project locally. In an environment, each is overridden by the property file of the integration, so write there only what differs.

| property | default | definition | explanation | how to change it |
|---|---|---|---|---|
| `csv.input.dir` | `/deployments/data` | Directory the CSV files are read from. | Mount a volume there; a file processed is moved to `.done`, an unreadable one to `.failed`. | Property file of the integration, one per environment |
| `csv.poll.delay` | `10000` | Milliseconds between two reads of the directory. | — | Property file of the integration; the default suits most cases |
| `quarkus.datasource.jdbc.url` | `jdbc:postgresql://localhost:5432/orders` | JDBC address of the database. | `jdbc:postgresql://<host>:<port>/<database>`; add `?sslmode=require` for a database that requires TLS. | Property file of the integration, one per environment |
| `quarkus.datasource.username` | `orders` | Database user. | The user needs the rights the migrations and the queries use, enough to create the tables once, then read and write them. | Property file of the integration, one per environment |
| `quarkus.datasource.password` | `${DB_PASSWORD:}` | Password of the database user. | Read from the environment, never written in the file. | Stored configuration in Secret Manager, given to the integration as the environment variable `DB_PASSWORD` |
| `quarkus.flyway.migrate-at-start` | `true` | Applies the migrations of `db/migration` at start-up. | Creates the tables the routes use, and upgrades them when a new migration is added. Set it to `false` only when a DBA applies the migrations. | Property file of the integration; the default suits most cases |
| `csv.rejected.dir` | `/deployments/data/rejected` | Directory of the rejected lines. | One file per input file, with the lines that could not be loaded and why. | Property file of the integration, one per environment |

#### Properties of the project

Kept as they are; listed so that their role is known.

| property | value | definition | explanation |
|---|---|---|---|
| `camel.main.routes-include-pattern` | `classpath:routes/*.camel.yaml` | Files Camel loads as routes. | Every `routes/*.camel.yaml` file is loaded; a route written elsewhere is ignored. |
| `quarkus.datasource.db-kind` | `postgresql` | Kind of database. | The driver and the migrations are written for PostgreSQL. |
| `quarkus.datasource.devservices.enabled` | `false` | Stops Quarkus from starting a database container of its own in dev mode. | The integration always uses the database it is given. |
| `quarkus.otel.metrics.enabled` | `true` | Exports the metrics through OpenTelemetry. | RMIA Observe reads the route and JVM metrics from there. |

### Changing more than a value

- **A system, a path, a mapping** — change the route or the mapping file in the repository, commit, and apply a new build, because a property changes a value and leaves the flow as it is.
- **A property of your own** — add it to `application.properties` with a default, read it as `{{name}}` in a route, and set it per environment like the others.
- **A Camel component option** — any `camel.component.<component>.<option>` written in the property file configures that component, without changing the routes.
- **The error handling** — in the `configuration-*.camel.yaml` files, which set the exceptions retried, their number and delay, and where a message goes after them.

## Enterprise use cases

The template loads files exported by systems that only know how to export files, and keeps the lines it cannot load instead of stopping on them.

### Supplier price lists (wholesale)

Suppliers send their price list each month as a CSV file. Purchasing needs it in the pricing database, and wants to know which lines were wrong rather than lose the whole list.

| Role | System | Hosting | Protocol |
|---|---|---|---|
| Source | CSV dropped on a shared volume by the file transfer service | On-premise | files |
| Target | Pricing database | Managed PostgreSQL | JDBC |

- **Adapt** — the JSONata mapping to the supplier's columns, the table in the migration, the volume at `csv.input.dir`.
- **Why this template** — a line with a bad price goes to the rejected file with its reason; the others are loaded.

### Payroll exports to the HR data warehouse (human resources)

The payroll software, installed on a server of the HR department, exports headcount and salary lines every night as CSV.

| Role | System | Hosting | Protocol |
|---|---|---|---|
| Source | Payroll software export | On-premise, legacy | files, written by a scheduled job |
| Target | HR reporting database | PostgreSQL in the cloud | JDBC, TLS |

- **Adapt** — the mapping of the payroll codes, `?sslmode=require` in the JDBC URL; access to the volume restricted, since the data is personal.

### Meter readings from field devices (utilities)

A collection system writes one CSV per substation each hour with the readings of its meters.

| Role | System | Hosting | Protocol |
|---|---|---|---|
| Source | Meter data collection | On-premise, operational network | files over a mounted share |
| Target | Readings database | PostgreSQL | JDBC |

- **Adapt** — the typing of timestamps and units in the mapping, a shorter `csv.poll.delay`.

### When it does not fit

- For files that are in an S3 bucket and must be refused whole when one line is wrong, see [`partner-files-s3`](/projects/templates/partner-files-s3).
- If the files are on a remote SFTP server, fetch them with [`sftp-to-sftp`](/projects/templates/sftp-to-sftp), or change the consumer of this template to `sftp:`.
