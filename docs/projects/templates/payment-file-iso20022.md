---
title: "SEPA Payment File (ISO 20022 pain.001)"
sidebar_label: "SEPA Payment File (ISO 20022 pain.001)"
description: "SEPA credit transfer files in ISO 20022 pain.001.001.09 with IBAN check digits, batches per execution date, xj and XSLT, XSD before the bank SFTP."
keywords: ["apache camel", "camel yaml dsl", "integration template", "xml", "iso20022", "sepa", "payments", "xj", "sftp", "kafka"]
---

SEPA credit transfer file in ISO 20022 pain.001.001.09 with an IBAN check, aggregation, xj and XSLT, and an XSD check before SFTP.

Template `payment-file-iso20022` of the [RMIA Template Reference](/projects/template-catalog), category **XML and JSONata**. To start a repository from it, see [Create from a template](/projects/tasks/create-from-a-template).

## How it works

Payments approved in the company's systems must reach the bank as a credit
transfer file. Banks in the SEPA area take ISO 20022 pain.001, usually by SFTP
or EBICS. The integration checks each payment, gathers them into one file per
execution date, writes the file, checks it against the official schema, and puts
it on the bank's server; a file the bank would refuse is never sent.

`kafka:payments.approved` → JSONata `mapping/payment.jsonata` (IBAN check
digits, BIC, EUR, amount, date) → `aggregate` per execution date → `xj` with
`xslt/batch-to-pain001.xsl` (JSON to pain.001) → `validator` with
`pain.001.001.09.xsd` → `sftp`, written as `.part` then renamed.

### Files

Under `src/main/resources`, one file per route, error handling configuration and REST contract, all loaded by `camel.main.routes-include-pattern = classpath:routes/*.camel.yaml`.

| file | what it holds |
|---|---|
| `routes/configuration-failures-go-to-the-caller.camel.yaml` | error handling `failures-go-to-the-caller`: Delivering the file handles none of its errors, so that the batch route retries the delivery and keeps the file when it cannot. |
| `routes/configuration-file-failures.camel.yaml` | error handling `file-failures`: A file the schema refuses is never sent, its batch goes to the rejected batches topic; a bank server that cannot be reached is retried, then the co... |
| `routes/route-batch-payments.camel.yaml` | route `batch-payments`: Gathers the payments of one execution date until the batch is full or its window ends, writes the pain.001 file, checks it against the ISO 20022 sc... |
| `routes/route-collect-payments.camel.yaml` | route `collect-payments`: Takes the approved payments, checks each one, IBAN check digits included, and gathers the valid ones into one batch per execution date; an invalid ... |
| `routes/route-deliver-to-bank.camel.yaml` | route `deliver-to-bank`: Writes the payment file on the bank's SFTP server under a temporary name, renamed once complete, so that the bank never reads half a file. |
| `mapping/payment.jsonata` | JSONata mapping |
| `xslt/batch-to-pain001.xsl` | XSLT stylesheet |
| `xsd/pain.001.001.09.xsd` | XML Schema the documents are validated against |
| `application.properties` | configuration, every value overridable per environment |

### Error handling

| what happens | what the integration does |
|---|---|
| an IBAN whose check digits are wrong (mod 97), a BIC of the wrong form, a currency other than EUR, an amount of zero or less, a date not `YYYY-MM-DD` | the payment goes to `kafka.topic.rejected` as received, with `x-rejection-reason`; the others are batched |
| the file does not pass the pain.001.001.09 schema (a name over 140 characters…) | nothing is sent; the batch goes to `kafka.topic.rejected-batches` with the schema errors |
| the bank's server cannot be reached | retried `bank.max-redeliveries` times, then the complete file goes to `kafka.topic.undelivered`, its name in `x-file-name`, to be sent again |
| a file of that name exists on the server | not overwritten (`fileExist: Fail`), so the delivery fails rather than replace a file the bank may be reading |

The tests covered five payments, two of them refused (an IBAN with a wrong check digit, a
payment in USD), two files written for two execution dates; a creditor name of
190 characters refused by the schema; the SFTP server stopped, four attempts,
the file kept whole in the undelivered topic.

### The file

```xml
<Document xmlns="urn:iso:std:iso:20022:tech:xsd:pain.001.001.09">
  <CstmrCdtTrfInitn>
    <GrpHdr><MsgId>P20261127023252215</MsgId><CreDtTm>2026-11-27T02:32:52</CreDtTm><NbOfTxs>2</NbOfTxs><CtrlSum>2015.50</CtrlSum>…</GrpHdr>
    <PmtInf><PmtMtd>TRF</PmtMtd><PmtTpInf><SvcLvl><Cd>SEPA</Cd></SvcLvl></PmtTpInf><ReqdExctnDt><Dt>2026-11-30</Dt></ReqdExctnDt>…
      <CdtTrfTxInf><PmtId><InstrId>PAY-1001</InstrId><EndToEndId>PAY-1001</EndToEndId></PmtId><Amt><InstdAmt Ccy="EUR">1770.00</InstdAmt></Amt>…</CdtTrfTxInf>
```

`xj` turns the batch JSON into its own XML form — every node an element with
`xj:name` and `xj:type` attributes — and runs the stylesheet on it in the same
step; the stylesheet selects on `@xj:name`, not on element names.

The schema in `xsd/` is `pain.001.001.09.xsd` as published on iso20022.org. A
bank's own rules (EPC implementation guidelines, a national profile, its
character set) go further; check the bank's guide, and test with its test
platform before the first real file.

### Things worth knowing

- Batches are held in memory until their window ends, so a restart within a window
  loses them, although their payments were read from Kafka. Give the `aggregate`
  a persistent `aggregationRepository` (JDBC), or keep the window short.
- Writing as `.part` then renaming matters, because a bank that picks up any file in the
  directory would otherwise read half a file.
- A signed file (XAdES, or EBICS) is not done here; the `xmlsecurity` component
  signs XML.

### Deploying on RMIA Platform

See [How to use](#how-to-use). Run a single replica, since two would build two files
for the same execution date.

## How to use

Every RMIA template is used the same way. A repository is created from it, adapted, then deployed as an integration whose settings — properties, secrets, storage, replicas — are given per environment. Only the values differ, listed below.

### Create the project

1. In **Integration Fabric**, go to **Integrations**, create a repository and choose **Create routes from template**.
2. In **Template Selection**, search for *SEPA Payment File (ISO 20022 pain.001)*, or filter on the **RMIA** source, and select it. **What's included** lists what it brings.
3. In **Repo Configuration**, name the repository after what it will do in your company — `supplier-payment-files`, not `payment-file-iso20022` — then create. The Web IDE opens on it.
4. Adapt the routes to your systems if needed. The files and their roles are listed on the [Home](#how-it-works) page. Commit.

The repository is a copy, so later changes to the template do not reach it.

### Before the first deployment

- **Secrets** — a stored configuration in Secret Manager holding `BANK_SFTP_PASSWORD`, available in the environment.
- **Kafka topics** — the topics named by `kafka.topic.approved`, `kafka.topic.rejected`, `kafka.topic.rejected-batches`, `kafka.topic.undelivered`, created on the cluster.
- **File** — `known_hosts` of the bank server at `bank.known-hosts-file`, as a stored configuration mounted in the integration.
- **Bank** — the SFTP account, the directory and the host key from the bank, and its test platform for the first files.
- **Network** — the systems the integration calls reachable from the environment, through a private link for a system inside the company network.

### Deploy it

1. In **Runtime Manager**, go to **Integrations**, choose **Create Integration**, set **Source mode** to **Git** and choose the repository, then a branch in development or a release in test and production.
2. Turn **Expose HTTP Endpoint** off — this integration answers no HTTP call except its health checks — then create.
3. Choose **Bind to environment**.
4. Under **Add Capability**, **Configuration**, add a property file holding the values of the table below for this environment.
5. Under **Add Capability**, **Environment**, add one line per secret, read from the stored configuration — `BANK_SFTP_PASSWORD=secret:<configuration>/<key>`.
6. Under **Add Capability**, **Volumes**, mount the stored configuration that holds `known_hosts` of the bank server at `bank.known-hosts-file`.
7. In **Overview**, open the **Scaling** tab and set the replicas — one, because two would write two files for the same execution date.
8. Choose **Apply changes**. The environment builds the image from the repository and starts the integration.

A property changed later is applied when the integration restarts; with **Hot Reload** on, a change of the property file restarts it.

### Properties

The values in `application.properties` are defaults for running the project locally. In an environment, each is overridden by the property file of the integration, so write there only what differs.

| property | default | definition | explanation | how to change it |
|---|---|---|---|---|
| `kafka.brokers` | `localhost:9092` | Kafka bootstrap servers. | Comma-separated `host:port`. A secured cluster also needs `camel.component.kafka.security-protocol`, `sasl-mechanism` and `sasl-jaas-config` in the same property file, the JAAS configuration from a stored configuration. | Property file of the integration, one per environment |
| `kafka.group-id` | `payment-file-iso20022` | Consumer group of the approved payments. | Keep it across deployments, since a new group reads the topic from the start and pays again what it finds. | Property file of the integration, one per environment |
| `kafka.topic.approved` | `payments.approved` | Topic of the approved payments. | — | Property file of the integration, one per environment |
| `kafka.topic.rejected` | `payments.rejected` | Topic of the payments refused by the checks. | A payment there is a supplier not paid, so watch this topic. | Property file of the integration, one per environment |
| `kafka.topic.rejected-batches` | `payments.batches.rejected` | Topic of the batches whose file the schema refused. | — | Property file of the integration, one per environment |
| `kafka.topic.undelivered` | `payments.files.undelivered` | Topic of the complete files the bank could not receive. | The pain.001 XML, its file name in `x-file-name`, ready to be put on the server again. | Property file of the integration, one per environment |
| `batch.max-payments` | `500` | Payments after which a file is written before the end of its window. | Within the bank limit per file. | Property file of the integration; the default suits most cases |
| `batch.window-ms` | `300000` | Milliseconds a batch gathers payments of one execution date. | Held in memory, so a restart within the window loses the batch. | Property file of the integration; the default suits most cases |
| `debtor.name` | `Firefly Industries SA` | Name of the account holder paying. | At most 140 characters, the schema limit. | Property file of the integration, one per environment |
| `debtor.iban` | `FR7610107001011234567890129` | IBAN the transfers are paid from. | — | Property file of the integration, one per environment |
| `debtor.bic` | `BREDFRPPXXX` | BIC of the debtor bank. | 8 or 11 characters. | Property file of the integration, one per environment |
| `bank.host` | `sftp.bank.example` | SFTP server of the bank. | — | Property file of the integration, one per environment |
| `bank.port` | `22` | Port of the bank server. | — | Property file of the integration, one per environment |
| `bank.directory` | `upload` | Directory the files are put in. | Given by the bank. | Property file of the integration, one per environment |
| `bank.username` | `firefly` | User on the bank server. | — | Property file of the integration, one per environment |
| `bank.password` | `${BANK_SFTP_PASSWORD:}` | Password on the bank server. | Many banks require a key instead. In that case, set `privateKeyFile` on the endpoint and mount the key from a stored configuration. | Stored configuration in Secret Manager, given to the integration as the environment variable `BANK_SFTP_PASSWORD` |
| `bank.known-hosts-file` | `/deployments/ssh/known_hosts` | Key of the bank server. | Mount it from a stored configuration; the bank gives its key fingerprint. | Property file of the integration, one per environment |
| `bank.connect-timeout` | `10000` | Milliseconds to open the SFTP connection. | — | Property file of the integration; the default suits most cases |
| `bank.max-redeliveries` | `3` | Retries of a delivery that failed. | After them, the file goes to the undelivered topic. | Property file of the integration; the default suits most cases |
| `bank.redelivery-delay` | `5000` | Milliseconds before the first retry, doubled each time. | — | Property file of the integration; the default suits most cases |

#### Properties of the project

Kept as they are; listed so that their role is known.

| property | value | definition | explanation |
|---|---|---|---|
| `camel.main.routes-include-pattern` | `classpath:routes/*.camel.yaml` | Files Camel loads as routes. | Every `routes/*.camel.yaml` file is loaded; a route written elsewhere is ignored. |
| `quarkus.otel.metrics.enabled` | `true` | Exports the metrics through OpenTelemetry. | RMIA Observe reads the route and JVM metrics from there. |
| `quarkus.kafka.devservices.enabled` | `false` | Stops Quarkus from starting a Kafka container of its own in dev mode. | The integration always uses the brokers it is given. |
| `bank.strict-host-key-checking` | `yes` | Refuses a server whose key is not in `known_hosts`. | Keep `yes`, because a payment file must never reach another server. |

### Changing more than a value

- **A system, a path, a mapping** — change the route or the mapping file in the repository, commit, and apply a new build, because a property changes a value and leaves the flow as it is.
- **A property of your own** — add it to `application.properties` with a default, read it as `{{name}}` in a route, and set it per environment like the others.
- **A Camel component option** — any `camel.component.<component>.<option>` written in the property file configures that component, without changing the routes.
- **The error handling** — in the `configuration-*.camel.yaml` files, which set the exceptions retried, their number and delay, and where a message goes after them.

## Enterprise use cases

The template turns payments decided in the company's systems into the file a bank
executes, checked before it leaves.

### Supplier payment runs (any company paying suppliers)

Accounts payable approves invoices for payment in the ERP or a spend management
tool; twice a week the payments must leave for the bank.

| Role | System | Hosting | Protocol |
|---|---|---|---|
| Source | Approved payments from the ERP or the AP tool | On-premise or SaaS, through Kafka | Kafka, JSON |
| Bank | Corporate bank's file channel | Bank | SFTP, pain.001.001.09 |

- **Adapt** — the debtor account per company of the group; `batch.window-ms`
  to the payment run; the bank's implementation guide.
- **Why this template** — an IBAN typed wrong is stopped before the bank, and a
  file the bank would refuse is never sent.

### Refunds and claim payments (insurance, e-commerce)

Claims and returns produce many small payments to customers every day.

| Role | System | Hosting | Protocol |
|---|---|---|---|
| Source | Claims system, returns service | Cloud | Kafka |
| Bank | Payment bank | Bank | SFTP, or EBICS through a gateway |

- **Adapt** — `batch.max-payments` to the bank's limit per file; the remittance
  information to the claim number.

### Payroll transfers (human resources, payroll bureaus)

The payroll engine produces the net pay of each employee for the pay date.

| Role | System | Hosting | Protocol |
|---|---|---|---|
| Source | Payroll engine | On-premise, often legacy | Kafka, or a file loaded into Kafka |
| Bank | Payroll account bank | Bank | SFTP or EBICS |

- **Adapt** — the category purpose `SALA` in `PmtTpInf`; access to the topics
  restricted, since salaries are personal data.

### When it does not fit

- If the bank only takes EBICS, put an EBICS client between the integration and the
  bank, or deliver to the EBICS gateway's directory.
- Instant payments one by one (SCT Inst) go through the bank's API, which this template does not call.
