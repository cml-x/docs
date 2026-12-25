---
title: "XML Document Router by Type and Version"
sidebar_label: "XML Document Router by Type and Version"
description: "XML documents routed by root namespace to one topic per type (UBL Order, DespatchAdvice, Invoice), a legacy format converted to UBL by XSLT."
keywords: ["apache camel", "camel yaml dsl", "integration template", "xml", "content-based-router", "xpath", "xslt", "ubl", "kafka"]
---

XML content-based router with XPath on the root namespace, XSLT conversion of a legacy format and nothing routed by guess.

Template `xml-content-router` of the [RMIA Template Reference](/projects/template-catalog), category **XML and JSONata**. To start a repository from it, see [Create from a template](/projects/tasks/create-from-a-template).

## How it works

An EDI translator, a supplier portal or a mail gateway puts every XML document it
receives on one topic. Consumers want only their own kind. The integration reads
the root element and its namespace, sends each document to the topic of its
type keyed by the sender and the document number, converts the order format of
the former ERP to UBL Order 2.1 so that consumers only know one format, and sets
aside what it does not recognise.

`kafka:documents.inbound` → XPath `namespace-uri(/*)` and `local-name(/*)` →
`choice` → `documents.orders`, `documents.despatch-advices`,
`documents.invoices`; legacy `PurchaseOrder` → `xslt-saxon` to UBL Order →
`documents.orders`; anything else → `documents.unrouted`.

### Files

Under `src/main/resources`, one file per route, error handling configuration and REST contract, all loaded by `camel.main.routes-include-pattern = classpath:routes/*.camel.yaml`.

| file | what it holds |
|---|---|
| `routes/configuration-failures-go-to-the-caller.camel.yaml` | error handling `failures-go-to-the-caller`: Setting a document aside handles none of its errors, so that a Kafka failure there is retried by the routing route like any other. |
| `routes/configuration-routing-failures.camel.yaml` | error handling `routing-failures`: Kafka unreachable is retried, then left unhandled, so that the consumer stops on the document and reads it again rather than commit past it; a conv... |
| `routes/route-route-document.camel.yaml` | route `route-document`: Reads the type of each XML document from its root element and namespace, and sends it to the topic of its type, keyed by the sender and the documen... |
| `routes/route-unrouted-document.camel.yaml` | route `unrouted-document`: Sets aside a document that is not well-formed or of no known type, as it was received, with the reason, rather than guess where it should go. |
| `xslt/legacy-order-to-ubl-order.xsl` | XSLT stylesheet |
| `application.properties` | configuration, every value overridable per environment |

### Routing

| root | namespace | goes to |
|---|---|---|
| `Order` | `urn:oasis:names:specification:ubl:schema:xsd:Order-2` | `kafka.topic.orders` |
| `DespatchAdvice` | `urn:oasis:names:specification:ubl:schema:xsd:DespatchAdvice-2` | `kafka.topic.despatch-advices` |
| `Invoice` | `urn:oasis:names:specification:ubl:schema:xsd:Invoice-2` | `kafka.topic.invoices` |
| `PurchaseOrder` | `urn:firefly:legacy:order:1` | converted to UBL Order 2.1, then `kafka.topic.orders` |
| anything else | | `kafka.topic.unrouted`, with `x-rejection-reason` |

The key is `<sender endpoint>:<document ID>`, the endpoint id of the seller or
supplier party, so the documents of one sender and one number stay in order. The
header `x-document-type` gives the root name.

UBL keeps the same namespace from 2.0 to 2.3 (`…:Order-2`). The version is in
`cbc:UBLVersionID`, and a router that needs it reads that element with XPath.

### Error handling

| the document | what happens |
|---|---|
| is not well-formed | set aside with the reason `not well-formed XML: …` |
| is of no known type (a UBL Catalogue here) | set aside with the reason `unknown document type: {namespace}name` |
| is a legacy order with a unit that has no UN/ECE code | the stylesheet stops with `error()`; set aside with the reason `conversion failed: unit ROULEAU has no UN/ECE code` |
| cannot be published, Kafka unreachable | retried, then left unhandled, so that with `breakOnFirstError` the consumer does not commit past it and reads it again |

Tested with a UBL Order, a UBL Invoice, a legacy order converted (units `PCE` → `C62`,
`M` → `MTR`, totals computed), a legacy order with an unknown unit, a UBL
Catalogue, and a cut document.

### Things worth knowing

- `breakOnFirstError: true` on the Kafka consumer matters, because without it a record
  whose processing failed is committed and skipped.
- XPath on `local-name()` and `namespace-uri()` does not depend on the prefixes a
  sender chooses.
- The units of the legacy format are mapped in a map of the stylesheet; a unit
  missing from it stops the conversion rather than send an order with a wrong
  quantity.

### Deploying on RMIA Platform

See [How to use](#how-to-use).

## How to use

Every RMIA template is used the same way. A repository is created from it, adapted, then deployed as an integration whose settings — properties, secrets, storage, replicas — are given per environment. Only the values differ, listed below.

### Create the project

1. In **Integration Fabric**, go to **Integrations**, create a repository and choose **Create routes from template**.
2. In **Template Selection**, search for *XML Document Router by Type and Version*, or filter on the **RMIA** source, and select it. **What's included** lists what it brings.
3. In **Repo Configuration**, name the repository after what it will do in your company — `b2b-documents-router`, not `xml-content-router` — then create. The Web IDE opens on it.
4. Adapt the routes to your systems if needed. The files and their roles are listed on the [Home](#how-it-works) page. Commit.

The repository is a copy, so later changes to the template do not reach it.

### Before the first deployment

- **Kafka topics** — the topics named by `kafka.topic.inbound`, `kafka.topic.orders`, `kafka.topic.despatch-advices`, `kafka.topic.invoices`, `kafka.topic.unrouted`, created on the cluster.
- **Network** — the systems the integration calls reachable from the environment, through a private link for a system inside the company network.

### Deploy it

1. In **Runtime Manager**, go to **Integrations**, choose **Create Integration**, set **Source mode** to **Git** and choose the repository, then a branch in development or a release in test and production.
2. Turn **Expose HTTP Endpoint** off — this integration answers no HTTP call except its health checks — then create.
3. Choose **Bind to environment**.
4. Under **Add Capability**, **Configuration**, add a property file holding the values of the table below for this environment.
5. In **Overview**, open the **Scaling** tab and set the replicas — up to the partitions of the inbound topic.
6. Choose **Apply changes**. The environment builds the image from the repository and starts the integration.

A property changed later is applied when the integration restarts; with **Hot Reload** on, a change of the property file restarts it.

### Properties

The values in `application.properties` are defaults for running the project locally. In an environment, each is overridden by the property file of the integration, so write there only what differs.

| property | default | definition | explanation | how to change it |
|---|---|---|---|---|
| `kafka.brokers` | `localhost:9092` | Kafka bootstrap servers. | Comma-separated `host:port`. A secured cluster also needs `camel.component.kafka.security-protocol`, `sasl-mechanism` and `sasl-jaas-config` in the same property file, the JAAS configuration from a stored configuration. | Property file of the integration, one per environment |
| `kafka.group-id` | `xml-content-router` | Consumer group. | — | Property file of the integration, one per environment |
| `kafka.topic.inbound` | `documents.inbound` | Topic the documents arrive on. | — | Property file of the integration, one per environment |
| `kafka.topic.orders` | `documents.orders` | Topic of the UBL orders, converted legacy orders included. | — | Property file of the integration, one per environment |
| `kafka.topic.despatch-advices` | `documents.despatch-advices` | Topic of the UBL despatch advices. | — | Property file of the integration, one per environment |
| `kafka.topic.invoices` | `documents.invoices` | Topic of the UBL invoices. | — | Property file of the integration, one per environment |
| `kafka.topic.unrouted` | `documents.unrouted` | Topic of the documents set aside. | As received, with `x-rejection-reason`. | Property file of the integration, one per environment |
| `kafka.max-redeliveries` | `5` | Retries of a publication when Kafka is unreachable. | After them, the document is read again from the inbound topic. | Property file of the integration; the default suits most cases |
| `kafka.redelivery-delay` | `2000` | Milliseconds before the first retry, doubled each time. | — | Property file of the integration; the default suits most cases |

#### Properties of the project

Kept as they are; listed so that their role is known.

| property | value | definition | explanation |
|---|---|---|---|
| `camel.main.routes-include-pattern` | `classpath:routes/*.camel.yaml` | Files Camel loads as routes. | Every `routes/*.camel.yaml` file is loaded; a route written elsewhere is ignored. |
| `quarkus.otel.metrics.enabled` | `true` | Exports the metrics through OpenTelemetry. | RMIA Observe reads the route and JVM metrics from there. |
| `quarkus.kafka.devservices.enabled` | `false` | Stops Quarkus from starting a Kafka container of its own in dev mode. | The integration always uses the brokers it is given. |

### Changing more than a value

- **A system, a path, a mapping** — change the route or the mapping file in the repository, commit, and apply a new build, because a property changes a value and leaves the flow as it is.
- **A property of your own** — add it to `application.properties` with a default, read it as `{{name}}` in a route, and set it per environment like the others.
- **A Camel component option** — any `camel.component.<component>.<option>` written in the property file configures that component, without changing the routes.
- **The error handling** — in the `configuration-*.camel.yaml` files, which set the exceptions retried, their number and delay, and where a message goes after them.

## Enterprise use cases

The template sorts mixed XML traffic so that each consumer receives only its
documents, in one format.

### B2B documents from an EDI translator (retail, consumer goods)

The EDI translator turns the EDIFACT messages of partners into UBL XML and puts
them all on one queue, whether orders, despatch advices or invoices.

| Role | System | Hosting | Protocol |
|---|---|---|---|
| Source | EDI translator | On-premise, legacy | Kafka, or JMS bridged to Kafka |
| Targets | Order management, warehouse, accounts payable | Mixed | Kafka, one topic per type |

- **Adapt** — the document types the partners send; the sender key to the GLN
  of the parties.
- **Why this template** — a new document type does not reach a consumer that
  cannot read it; it waits in the unrouted topic.

### Migration from a legacy order format (manufacturing)

The former ERP sent orders in its own XML format; some suppliers' systems still
produce it. The new order management only takes UBL.

| Role | System | Hosting | Protocol |
|---|---|---|---|
| Source | Partners still on the legacy format, and UBL partners | Partners | XML over SFTP or AS2, loaded into Kafka |
| Target | Order management | Cloud | Kafka, UBL Order 2.1 |

- **Adapt** — the stylesheet to the legacy format and its codes; the unit map.
- **Why this template** — the migration happens in one stylesheet; partners
  move to UBL at their own pace.

### Customs and trade documents (logistics, freight forwarding)

A forwarder receives declarations, manifests and status messages, each in its
schema and version.

| Role | System | Hosting | Protocol |
|---|---|---|---|
| Source | Customs gateway, carriers | Public and partner systems | XML |
| Targets | Customs filing, track and trace | On-premise and cloud | Kafka |

- **Adapt** — the namespaces of the customs schemas, with the version read from
  the namespace or an element.

### When it does not fit

- If the documents are JSON, route on a JSONPath expression the same way.
- When the content must be checked and booked, see [`ubl-invoice-to-erp`](/projects/templates/ubl-invoice-to-erp).
