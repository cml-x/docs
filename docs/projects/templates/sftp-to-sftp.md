---
title: "SFTP to SFTP File Transfer"
sidebar_label: "SFTP to SFTP File Transfer"
description: "Moves files between two SFTP servers, sorted by type, written under a temporary name, retried, and moved to .failed when the target is down."
keywords: ["apache camel", "camel yaml dsl", "integration template", "sftp", "file-transfer", "retry"]
---

SFTP to SFTP file transfer, sorted by type, with retries and a failed folder.

Template `sftp-to-sftp` of the [RMIA Template Reference](/projects/template-catalog), category **Files and transfers**. To start a repository from it, see [Create from a template](/projects/tasks/create-from-a-template).

## How it works

A partner drops files on an SFTP server; they must end on another SFTP server,
sorted by type, never half-written, and never lost when the target is down. The
source file is only moved away once the upload has succeeded.

### Files

Under `src/main/resources`, one file per route, error handling configuration and REST contract, all loaded by `camel.main.routes-include-pattern = classpath:routes/*.camel.yaml`.

| file | what it holds |
|---|---|
| `routes/configuration-failures-go-to-the-caller.camel.yaml` | error handling `failures-go-to-the-caller`: The upload handles none of its errors, so that the calling route retries it and moves the source file to .failed if it never succeeds. |
| `routes/configuration-transfer-failures.camel.yaml` | error handling `transfer-failures`: A transfer that keeps failing is retried with an exponential back-off; the source file is then moved to .failed on the source server, where it can ... |
| `routes/route-send-to-target.camel.yaml` | route `send-to-target`: Writes the file on the target server under a temporary name, renamed once complete, so that nobody reads a half-written file. |
| `routes/route-sftp-to-sftp.camel.yaml` | route `sftp-to-sftp`: Moves each file dropped on the source server to the target server, sorted into a directory by type; an empty file is not sent. |
| `application.properties` | configuration, every value overridable per environment |

### Error handling

| what happens | what the route does | where the source file ends |
|---|---|---|
| upload succeeds | written as `<name>.part`, renamed to `<name>` | `.done` |
| empty file | logged `file.empty`, not sent | `.done` |
| target unreachable, refused login, disk full | retried 3 times (2 s, 4 s, 8 s), then logged `file.failed` | `.failed` |
| source unreachable | the consumer retries on its next poll | stays where it is |

Moving a file back from `.failed` to `{{source.directory}}` sends it again.

The temporary name matters on the target side, because whoever reads the target
directory then never sees a partial file under its final name.

### Host keys

`strictHostKeyChecking` is `yes`, so both servers' keys must be in
`sftp.known-hosts-file`, and an unknown or changed key stops the transfer.
Build the file with `ssh-keyscan`:

```bash
ssh-keyscan -p 22 sftp.partner.example sftp.archive.example > known_hosts
```

and mount it at `/deployments/ssh/known_hosts` (from a secret on RMIA Platform).
`useUserKnownHostsFile` is `false`, so the user's own `~/.ssh/known_hosts` is
neither read nor written.

### Configuration

| property | default | what it is |
|---|---|---|
| `source.host`, `source.port` | `sftp.partner.example`, `22` | source server |
| `source.directory` | `inbox` | directory polled |
| `source.username` | `partner` | source user |
| `source.password` | `${SOURCE_SFTP_PASSWORD:}` | from the environment |
| `source.poll.delay` | `10000` | ms between polls |
| `target.host`, `target.port` | `sftp.archive.example`, `22` | target server |
| `target.directory` | `outbox` | root of the sorted directories, created as needed |
| `target.username` | `archive` | target user |
| `target.password` | `${TARGET_SFTP_PASSWORD:}` | from the environment |
| `sftp.strict-host-key-checking` | `yes` | `no` only for a local test |
| `sftp.known-hosts-file` | `/deployments/ssh/known_hosts` | known hosts of both servers |
| `transfer.max-redeliveries` | `3` | retries of a failed upload |
| `transfer.redelivery-delay` | `2000` | first retry delay, doubled each time |

Passwords are passed as `RAW(...)` in the endpoint, so characters such as `+`
or `&` reach the server unchanged.

### Things worth knowing

- **Empty files need `readLockMinLength: 0`.** With `readLock: changed` the
  default minimum length is 1, and an empty file is never picked up at all.
- **The sorting reads `${file:ext}`.** It was checked with single-extension
  names (`orders.csv`, `order.xml`, `notes.txt`); check how your multi-dot
  names (`report.tar.gz`) are read before relying on them. `${file:ext.single}`
  does not exist in Camel 4.22 and fails at start-up.
- **The upload route has no error handler of its own**, so that the consuming
  route sees the failure, retries it and moves the file to `.failed`.

### Deploying on RMIA Platform

Create the integration from this template, set both servers for each
environment, keep the two passwords in Secret Manager (given to the integration
as `SOURCE_SFTP_PASSWORD` and `TARGET_SFTP_PASSWORD`), and mount the known
hosts file from a secret at `sftp.known-hosts-file`.

## How to use

Every RMIA template is used the same way. A repository is created from it, adapted, then deployed as an integration whose settings — properties, secrets, storage, replicas — are given per environment. Only the values differ, listed below.

### Create the project

1. In **Integration Fabric**, go to **Integrations**, create a repository and choose **Create routes from template**.
2. In **Template Selection**, search for *SFTP to SFTP File Transfer*, or filter on the **RMIA** source, and select it. **What's included** lists what it brings.
3. In **Repo Configuration**, name the repository after what it will do in your company — `bank-statements-transfer`, not `sftp-to-sftp` — then create. The Web IDE opens on it.
4. Adapt the routes to your systems if needed. The files and their roles are listed on the [Home](#how-it-works) page. Commit.

The repository is a copy, so later changes to the template do not reach it.

### Before the first deployment

- **Secrets** — a stored configuration in Secret Manager holding `SOURCE_SFTP_PASSWORD`, `TARGET_SFTP_PASSWORD`, available in the environment.
- **File** — `known_hosts` at `sftp.known-hosts-file`, as a stored configuration mounted in the integration.
- **Network** — the systems the integration calls reachable from the environment, through a private link for a system inside the company network.

### Deploy it

1. In **Runtime Manager**, go to **Integrations**, choose **Create Integration**, set **Source mode** to **Git** and choose the repository, then a branch in development or a release in test and production.
2. Turn **Expose HTTP Endpoint** off — this integration answers no HTTP call except its health checks — then create.
3. Choose **Bind to environment**.
4. Under **Add Capability**, **Configuration**, add a property file holding the values of the table below for this environment.
5. Under **Add Capability**, **Environment**, add one line per secret, read from the stored configuration — `SOURCE_SFTP_PASSWORD=secret:<configuration>/<key>`, `TARGET_SFTP_PASSWORD=secret:<configuration>/<key>`.
6. Under **Add Capability**, **Volumes**, mount the stored configuration that holds `known_hosts` at `sftp.known-hosts-file`.
7. In **Overview**, open the **Scaling** tab and set the replicas — one.
8. Choose **Apply changes**. The environment builds the image from the repository and starts the integration.

A property changed later is applied when the integration restarts; with **Hot Reload** on, a change of the property file restarts it.

### Properties

The values in `application.properties` are defaults for running the project locally. In an environment, each is overridden by the property file of the integration, so write there only what differs.

| property | default | definition | explanation | how to change it |
|---|---|---|---|---|
| `source.host` | `sftp.partner.example` | SFTP server files are taken from. | — | Property file of the integration, one per environment |
| `source.port` | `22` | Port of the source server. | — | Property file of the integration, one per environment |
| `source.directory` | `inbox` | Directory read on the source server. | Relative to the home directory of the user. | Property file of the integration, one per environment |
| `source.username` | `partner` | User on the source server. | — | Property file of the integration, one per environment |
| `source.password` | `${SOURCE_SFTP_PASSWORD:}` | Password on the source server. | Read from the environment, never written in the file. | Stored configuration in Secret Manager, given to the integration as the environment variable `SOURCE_SFTP_PASSWORD` |
| `source.poll.delay` | `10000` | Milliseconds between two reads of the source directory. | — | Property file of the integration; the default suits most cases |
| `target.host` | `sftp.archive.example` | SFTP server files are written to. | — | Property file of the integration, one per environment |
| `target.port` | `22` | Port of the target server. | — | Property file of the integration, one per environment |
| `target.directory` | `outbox` | Directory written on the target server. | Files are sorted under it by type. | Property file of the integration, one per environment |
| `target.username` | `archive` | User on the target server. | — | Property file of the integration, one per environment |
| `target.password` | `${TARGET_SFTP_PASSWORD:}` | Password on the target server. | Read from the environment, never written in the file. | Stored configuration in Secret Manager, given to the integration as the environment variable `TARGET_SFTP_PASSWORD` |
| `sftp.known-hosts-file` | `/deployments/ssh/known_hosts` | Keys of the two servers. | Mount it from a stored configuration; get the keys with `ssh-keyscan -p <port> <host>`. | Property file of the integration, one per environment |
| `transfer.max-redeliveries` | `3` | Retries of a failed write to the target. | After them, the file is moved to `.failed` on the source. | Property file of the integration; the default suits most cases |
| `transfer.redelivery-delay` | `2000` | Milliseconds before the first retry, doubled each time. | — | Property file of the integration; the default suits most cases |

#### Properties of the project

Kept as they are; listed so that their role is known.

| property | value | definition | explanation |
|---|---|---|---|
| `camel.main.routes-include-pattern` | `classpath:routes/*.camel.yaml` | Files Camel loads as routes. | Every `routes/*.camel.yaml` file is loaded; a route written elsewhere is ignored. |
| `sftp.strict-host-key-checking` | `yes` | Refuses a server whose key is not in `known_hosts`. | Keep `yes` outside a test, because `no` accepts any server answering at the address. |
| `quarkus.otel.metrics.enabled` | `true` | Exports the metrics through OpenTelemetry. | RMIA Observe reads the route and JVM metrics from there. |

### Changing more than a value

- **A system, a path, a mapping** — change the route or the mapping file in the repository, commit, and apply a new build, because a property changes a value and leaves the flow as it is.
- **A property of your own** — add it to `application.properties` with a default, read it as `{{name}}` in a route, and set it per environment like the others.
- **A Camel component option** — any `camel.component.<component>.<option>` written in the property file configures that component, without changing the routes.
- **The error handling** — in the `configuration-*.camel.yaml` files, which set the exceptions retried, their number and delay, and where a message goes after them.

## Enterprise use cases

The template replaces the scripts and scheduled tasks that move files between servers, with retries, host key checks and a place for the files that could not be moved.

### Bank statements to the treasury system (finance)

The bank puts the account statements of the day (CAMT.053, MT940) on its SFTP server. The treasury management system reads them from its own SFTP inbox.

| Role | System | Hosting | Protocol |
|---|---|---|---|
| Source | Bank SFTP server | Bank | SFTP, key or password |
| Target | Treasury system inbox | On-premise | SFTP |

- **Adapt** — the two servers, the sorting by type (`.xml` CAMT, `.sta` MT940), the bank's host key in `known_hosts`.
- **Why this template** — the file is written under a temporary name and renamed, so the treasury system never reads half a statement.

### EDI files with a retail partner (retail, consumer goods)

A retailer exchanges EDIFACT orders and despatch advices with its suppliers through their SFTP servers.

| Role | System | Hosting | Protocol |
|---|---|---|---|
| Source | Supplier SFTP outbox | Partner | SFTP |
| Target | EDI translator inbox | On-premise, legacy | SFTP |

- **Adapt** — one integration per partner; the directories per message type.

### Archive of production reports (manufacturing)

Each plant's MES writes quality reports to a local SFTP server; they must be copied to the central archive.

| Role | System | Hosting | Protocol |
|---|---|---|---|
| Source | Plant SFTP server | On-premise, plant network | SFTP |
| Target | Central archive | Data centre | SFTP |

- **Adapt** — the plant network reached through a private link; `source.poll.delay` to the pace of the reports.

### When it does not fit

- If the target is a bucket, write with `aws2-s3` as [`partner-files-s3`](/projects/templates/partner-files-s3) does.
- When the content must be checked or transformed, load it with [`csv-to-database`](/projects/templates/csv-to-database), or add a mapping between the two endpoints.
