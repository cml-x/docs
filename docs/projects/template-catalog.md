---
title: RMIA Template Reference
sidebar_label: RMIA Template Reference
---

The templates the platform publishes, offered with the **RMIA** source in the template
selection. Each is a complete integration in Camel YAML DSL (Camel 4.22, Camel Quarkus 3.39),
with its error handling, and was run against its systems, on its nominal path and on each failure
listed, before it was published. Its README lists the properties to set. The wiki of its
repository has three pages:

| Wiki page | What it gives |
|---|---|
| **Home** | the flow, the files, the error handling, how to run it locally |
| **How to use** | the steps to create a project from it and deploy it, and every property with its definition, its explanation and how to change it |
| **Enterprise use cases** | concrete cases it covers (systems, SaaS, on-premise or legacy hosting, protocols), what to adapt for each, and when another template fits better |

Each template has a page of its own, reached from its title in the tables below. The page covers how it works, how
to use it, and the enterprise use cases it covers.

To start from one, see [Create from a template](/projects/tasks/create-from-a-template). Why they are
built the way they are is explained in [Repository Template Model](/projects/create-template).

## Template categories

The template selection groups the templates by the `category` of their manifest `.camel.json`,
the sections below follow the same categories, and each template is shown under its title with
the repository name below it. `blank` stands apart, as **Start from scratch**, an empty
integration, no route and no component, everything written from scratch.

## APIs

| Template | What it does | Patterns | Systems | In practice |
|---|---|---|---|---|
| [REST API over an HTTPS Backend](/projects/templates/rest-to-https)<br/>`rest-to-https` | REST API answered by an HTTPS backend; every backend failure turned into a status | request validation, circuit breaker with timeout and fallback, JSONata mapping | HTTPS | [Use cases](/projects/templates/rest-to-https#enterprise-use-cases) |
| [Order Intake API with Transactional Outbox](/projects/templates/order-intake-api)<br/>`order-intake-api` | Contract-first order API that a client can call again safely | OpenAPI contract, JSON Schema, `Idempotency-Key`, transactional outbox | PostgreSQL, Kafka | [Use cases](/projects/templates/order-intake-api#enterprise-use-cases) |
| [Supplier Price Aggregator API](/projects/templates/price-aggregator-api)<br/>`price-aggregator-api` | Asks every supplier in parallel and answers with the best sellable offer | scatter-gather with a timeout, normalisation per supplier, partial answers | HTTPS | [Use cases](/projects/templates/price-aggregator-api#enterprise-use-cases) |
| [REST Facade over a Legacy SOAP Service](/projects/templates/soap-to-rest-facade)<br/>`soap-to-rest-facade` | REST/JSON API in front of a legacy SOAP service | envelope template, XSLT 3.0 to JSON, SOAP faults to HTTP statuses | SOAP | [Use cases](/projects/templates/soap-to-rest-facade#enterprise-use-cases) |

## Events and messaging

| Template | What it does | Patterns | Systems | In practice |
|---|---|---|---|---|
| [Scheduled HTTPS Poll to Kafka](/projects/templates/timer-http-to-kafka)<br/>`timer-http-to-kafka` | Polls an HTTPS source every minute and publishes each item once, by state | split, idempotent consumer, content-based router, dead letter channel | HTTPS, Kafka | [Use cases](/projects/templates/timer-http-to-kafka#enterprise-use-cases) |
| [Kafka Records to an HTTPS Service](/projects/templates/kafka-to-https)<br/>`kafka-to-https` | Delivers Kafka records to an HTTPS service | refusals parked at once, exponential back-off, dead letter topic | Kafka, HTTPS | [Use cases](/projects/templates/kafka-to-https#enterprise-use-cases) |
| [PostgreSQL Change Data Capture to Kafka](/projects/templates/cdc-postgres-to-kafka)<br/>`cdc-postgres-to-kafka` | Publishes every insert, update and delete of chosen tables, one topic per table | change data capture with Debezium, keyed events, capture waits for Kafka | PostgreSQL, Kafka | [Use cases](/projects/templates/cdc-postgres-to-kafka#enterprise-use-cases) |

## Files and transfers

| Template | What it does | Patterns | Systems | In practice |
|---|---|---|---|---|
| [CSV Files to PostgreSQL](/projects/templates/csv-to-database)<br/>`csv-to-database` | Loads CSV files line by line; rejected lines set aside, unreadable files moved aside | split, JSONata typing, Flyway schema | files, PostgreSQL | [Use cases](/projects/templates/csv-to-database#enterprise-use-cases) |
| [SFTP to SFTP File Transfer](/projects/templates/sftp-to-sftp)<br/>`sftp-to-sftp` | Moves files between two SFTP servers, sorted by type | temporary name while writing, retries, `.failed` folder | SFTP | [Use cases](/projects/templates/sftp-to-sftp#enterprise-use-cases) |
| [Partner Files from S3, per Warehouse](/projects/templates/partner-files-s3)<br/>`partner-files-s3` | Checks partner CSV files row by row and writes one stock summary per warehouse | quarantine of a whole file, aggregator over a time window | S3 | [Use cases](/projects/templates/partner-files-s3#enterprise-use-cases) |

## CRM

| Template | What it does | Patterns | Systems | In practice |
|---|---|---|---|---|
| [CRM Lead Capture API](/projects/templates/lead-capture-api)<br/>`lead-capture-api` | Takes leads from a web form and records them in the CRM, without duplicating known contacts | JSON Schema, consent check, deduplication, retries then 503 with `Retry-After` | CRM API | [Use cases](/projects/templates/lead-capture-api#enterprise-use-cases) |
| [Customer Database to CRM Sync](/projects/templates/contacts-db-to-crm)<br/>`contacts-db-to-crm` | Keeps the CRM's contacts in step with the customer database | incremental sync on `(updated_at, id)`, throttling, upsert by external id, error table | PostgreSQL, CRM API | [Use cases](/projects/templates/contacts-db-to-crm#enterprise-use-cases) |
| [CRM Webhooks to Kafka](/projects/templates/crm-webhook-to-kafka)<br/>`crm-webhook-to-kafka` | Receives the CRM's webhooks and publishes each event once, by family | shared token, JSON Schema, idempotent consumer, routing by event type | CRM webhooks, Kafka | [Use cases](/projects/templates/crm-webhook-to-kafka#enterprise-use-cases) |
| [Won CRM Deal to ERP Invoice](/projects/templates/deal-won-to-erp)<br/>`deal-won-to-erp` | Turns a won deal into an ERP invoice and writes its number back on the deal | multi-step orchestration, `Idempotency-Key`, retries then parking | Kafka, ERP API, CRM API | [Use cases](/projects/templates/deal-won-to-erp#enterprise-use-cases) |
| [Nightly CRM Export to S3](/projects/templates/crm-export-to-s3)<br/>`crm-export-to-s3` | Exports every CRM contact each night as one JSON Lines file, partitioned by date | Quartz cron, loop over pages, page retries, all-or-nothing | CRM API, S3 | [Use cases](/projects/templates/crm-export-to-s3#enterprise-use-cases) |

## XML and JSONata

| Template | What it does | Patterns | Systems | In practice |
|---|---|---|---|---|
| [UBL E-Invoices to the ERP](/projects/templates/ubl-invoice-to-erp)<br/>`ubl-invoice-to-erp` | Books UBL 2.1 e-invoices (Peppol BIS Billing 3.0) in the ERP, once per supplier and number | OASIS XSD with `validator`, EN 16931 rule in XPath, XSLT 3.0 to JSON, idempotent consumer | HTTPS, ERP API | [Use cases](/projects/templates/ubl-invoice-to-erp#enterprise-use-cases) |
| [Large XML Product Feed to Kafka](/projects/templates/large-xml-feed-to-kafka)<br/>`large-xml-feed-to-kafka` | Publishes the products of a BMEcat catalogue of any size, one by one as the file streams | `split` streaming with `xtokenize` (StAX), `jacksonXml`, JSONata, products in error set aside | files, Kafka | [Use cases](/projects/templates/large-xml-feed-to-kafka#enterprise-use-cases) |
| [SEPA Payment File (ISO 20022 pain.001)](/projects/templates/payment-file-iso20022)<br/>`payment-file-iso20022` | Turns approved payments into SEPA credit transfer files for the bank | IBAN check digits in JSONata, aggregator per execution date, `xj` and XSLT to pain.001.001.09, XSD before sending | Kafka, SFTP | [Use cases](/projects/templates/payment-file-iso20022#enterprise-use-cases) |
| [XML Document Router by Type and Version](/projects/templates/xml-content-router)<br/>`xml-content-router` | Sends each XML document of a shared topic to the topic of its type, a legacy format converted to UBL | content-based router on root namespace in XPath, XSLT conversion, unrouted documents set aside | Kafka | [Use cases](/projects/templates/xml-content-router#enterprise-use-cases) |
| [E-Commerce Orders to a Canonical Model](/projects/templates/canonical-order-hub)<br/>`canonical-order-hub` | Maps the order webhooks of Shopify, WooCommerce and Magento 2 to one canonical order | one JSONata mapping per source chosen by `toD`, JSON Schema of the canonical model | HTTPS webhooks, Kafka | [Use cases](/projects/templates/canonical-order-hub#enterprise-use-cases) |

## Salesforce

| Template | What it does | Patterns | Systems | In practice |
|---|---|---|---|---|
| [Salesforce Change Data Capture to Kafka](/projects/templates/salesforce-cdc-to-kafka)<br/>`salesforce-cdc-to-kafka` | Publishes the Change Data Capture events of Salesforce, one record per changed record and one topic per object | Pub/Sub API subscription, replay id kept on a volume, capture waits for Kafka | Salesforce, Kafka | [Use cases](/projects/templates/salesforce-cdc-to-kafka#enterprise-use-cases) |
| [ERP Accounts to Salesforce, Bulk API 2.0](/projects/templates/erp-to-salesforce-bulk-upsert)<br/>`erp-to-salesforce-bulk-upsert` | Keeps Salesforce accounts in step with the ERP, thousands at a time | incremental read on `(updated_at, id)`, Bulk API 2.0 upsert by external id, job followed to its end, refused rows kept | PostgreSQL, Salesforce | [Use cases](/projects/templates/erp-to-salesforce-bulk-upsert#enterprise-use-cases) |

The two Salesforce templates were tested against WireMock and the local broker, not against a
Salesforce org. The OAuth login, the Bulk API 2.0 calls and the processing of change events
were, the gRPC subscription of the Pub/Sub API was not. Each wiki says what was tested; test
against a Developer Edition org before production.

## B2B and EDI

| Template | What it does | Patterns | Systems | In practice |
|---|---|---|---|---|
| [AS2 Inbound EDI Messages to Kafka](/projects/templates/as2-inbound-edi-to-kafka)<br/>`as2-inbound-edi-to-kafka` | AS2 server for trading partners that publishes EDIFACT interchanges to one topic per message type | decryption, signature check, signed MDN sent once on Kafka, idempotent consumer on the control reference | AS2, Kafka | [Use cases](/projects/templates/as2-inbound-edi-to-kafka#enterprise-use-cases) |
| [Documents to Partners over AS2](/projects/templates/kafka-to-as2-outbound)<br/>`kafka-to-as2-outbound` | Sends interchanges to a trading partner over AS2 | signed and encrypted, signed MDN asked, disposition read from the MDN, refusals parked, retries | Kafka, AS2 | [Use cases](/projects/templates/kafka-to-as2-outbound#enterprise-use-cases) |

Tested against OpenAS2 4.5.0 as the partner.

## Identity and directory

| Template | What it does | Patterns | Systems | In practice |
|---|---|---|---|---|
| [LDAP Directory Lookup API](/projects/templates/directory-lookup-api)<br/>`directory-lookup-api` | REST API over the company directory, returning a person with manager and groups | LDAP filter injection refused, results to JSON, 503 when the directory is down | LDAP | [Use cases](/projects/templates/directory-lookup-api#enterprise-use-cases) |
| [HR Joiners, Movers and Leavers to LDAP](/projects/templates/hr-to-ldap-provisioning)<br/>`hr-to-ldap-provisioning` | Applies joiners, movers and leavers of the HR system to the directory | LDIF changes checked one by one, leavers out of every group then moved, connection reopened | Kafka, LDAP | [Use cases](/projects/templates/hr-to-ldap-provisioning#enterprise-use-cases) |

Tested against OpenLDAP.

## Data warehouse

| Template | What it does | Patterns | Systems | In practice |
|---|---|---|---|---|
| [Kafka Events to Snowflake, Micro-Batches](/projects/templates/kafka-to-snowflake)<br/>`kafka-to-snowflake` | Loads Kafka events into Snowflake tables within minutes | consumer in batching mode, JDBC batch into staging, MERGE on the last version, offsets committed after the load | Kafka, Snowflake | [Use cases](/projects/templates/kafka-to-snowflake#enterprise-use-cases) |
| [Snowflake Scores to Salesforce (Reverse ETL)](/projects/templates/snowflake-to-salesforce)<br/>`snowflake-to-salesforce` | Brings scores computed in Snowflake to the Salesforce accounts (reverse ETL) | incremental read on `(SCORED_AT, ERP_ID)`, Bulk API 2.0 upsert, position and refused rows kept in Snowflake | Snowflake, Salesforce | [Use cases](/projects/templates/snowflake-to-salesforce#enterprise-use-cases) |

Both were tested with the Snowflake JDBC driver against fakesnow, an emulator that runs the
Snowflake SQL dialect on DuckDB, not against a Snowflake account.

## AI and agents

| Template | What it does | Patterns | Systems | In practice |
|---|---|---|---|---|
| [MCP Tool Server over an HTTPS Backend](/projects/templates/mcp-tools-over-https)<br/>`mcp-tools-over-https` | Gives AI agents tools that read a system over HTTPS | one route per tool with typed arguments, argument check before the call, JSONata model made for the agent | MCP, HTTPS backend | [Use cases](/projects/templates/mcp-tools-over-https#enterprise-use-cases) |
| [Assistant API over an AI Gateway with MCP Tools](/projects/templates/assistant-api-with-mcp-tools)<br/>`assistant-api-with-mcp-tools` | Answers a question with a model that reads your systems through tools | question validated before the model, tool rounds run by the model call, bounded tokens and rounds, failures answered as one status | AI gateway, MCP | [Use cases](/projects/templates/assistant-api-with-mcp-tools#enterprise-use-cases) |

The two work together: the first serves the tools the second gives to its model. The assistant
was tested against a model simulator, not against a hosted model.

## What a template expects

| Template | Secrets, given to the integration as | Storage | Replicas |
|---|---|---|---|
| `csv-to-database`, `order-intake-api`, `contacts-db-to-crm` | `DB_PASSWORD` | a volume for the input files (`csv-to-database`) | one for `contacts-db-to-crm` |
| `sftp-to-sftp` | `SOURCE_SFTP_PASSWORD`, `TARGET_SFTP_PASSWORD` | the `known_hosts` file | any |
| `cdc-postgres-to-kafka` | `CDC_DB_PASSWORD` | a persistent volume for the offset file | one |
| `partner-files-s3` | `S3_ACCESS_KEY`, `S3_SECRET_KEY` | — | one |
| `lead-capture-api` | `CRM_TOKEN` | — | any |
| `crm-webhook-to-kafka` | `CRM_WEBHOOK_TOKEN` | — | any; each replica recognises only the duplicates it received |
| `deal-won-to-erp` | `ERP_TOKEN`, `CRM_TOKEN` | — | any |
| `crm-export-to-s3` | `CRM_TOKEN`, `S3_ACCESS_KEY`, `S3_SECRET_KEY` | — | one |
| `ubl-invoice-to-erp` | `ERP_TOKEN` | — | one, or more with the ERP's `Idempotency-Key` |
| `large-xml-feed-to-kafka` | — | a volume for the catalogues | one |
| `payment-file-iso20022` | `BANK_SFTP_PASSWORD` | the `known_hosts` file of the bank server | one |
| `salesforce-cdc-to-kafka` | `SF_CLIENT_ID`, `SF_CLIENT_SECRET` | a persistent volume for the replay position | one |
| `erp-to-salesforce-bulk-upsert` | `DB_PASSWORD`, `SF_CLIENT_ID`, `SF_CLIENT_SECRET` | — | one |
| `as2-inbound-edi-to-kafka`, `kafka-to-as2-outbound` | `AS2_KEYSTORE_PASSWORD` | the AS2 keystore, with our key and the partner certificate | one inbound; outbound up to the partitions |
| `directory-lookup-api` | `LDAP_BIND_PASSWORD` | — | two or more |
| `hr-to-ldap-provisioning` | `LDAP_BIND_PASSWORD` | — | one |
| `kafka-to-snowflake` | the Snowflake private key, as a mounted file | — | up to the partitions |
| `snowflake-to-salesforce` | the Snowflake private key, `SF_CLIENT_ID`, `SF_CLIENT_SECRET` | — | one |
| `mcp-tools-over-https` | — | — | one |
| `assistant-api-with-mcp-tools` | `MODEL_KEY` | — | two or more |

The other templates need no secret of their own; the credentials of their target systems, when
there are some, are stored in Secret Manager and read as properties. Addresses, topics, buckets
and tuning values are properties with a default, to set for each environment.

## Files of a template

Every template has the same layout under `src/main/resources`:

| Path | Holds |
|---|---|
| `routes/<api-id>.camel.yaml` | the REST contract, or a reference to `api/*.yaml` |
| `routes/route-<id>.camel.yaml` | one route |
| `routes/configuration-<id>.camel.yaml` | one route configuration, the error handling of the routes that name it |
| `routes/beans.camel.yaml` | beans declared in YAML |
| `api/` | OpenAPI contracts |
| `schema/` | JSON Schemas the input is validated against |
| `mapping/` | JSONata mappings |
| `xsd/` | XML Schemas, as their standards body publishes them |
| `xslt/` | XSLT stylesheets |
| `db/migration/` | Flyway migrations, run at start-up |
| `application.properties` | every value, overridable per environment |

At the root, `.camel.json` is the manifest of the project, with its Camel dependencies and the
`title` the catalog shows. The README lists the files above with the role of each, taken from
the `description` of its routes.

## Topics

The template selection matches topics. The RMIA templates use the system (`kafka`,
`postgresql`, `s3`, `sftp`, `soap`, `crm`, `erp`), the protocol or style (`api`, `openapi`,
`webhook`, `https`, `xml`, `ubl`, `iso20022`, `salesforce`), and the pattern (`dead-letter-channel`,
`idempotent-consumer`, `outbox`, `cdc`, `scatter-gather`, `aggregator`, `throttle`, `orchestration`,
`content-based-router`, `canonical-model`, `streaming`).
