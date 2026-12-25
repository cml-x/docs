---
title: "UBL E-Invoices to the ERP"
sidebar_label: "UBL E-Invoices to the ERP"
description: "UBL 2.1 e-invoices (Peppol BIS 3.0) to the ERP with OASIS XSD validation, EN 16931 totals rule in XPath, XSLT 3.0 to JSON, booked once per supplier and number."
keywords: ["apache camel", "camel yaml dsl", "integration template", "xml", "ubl", "peppol", "e-invoicing", "xslt", "xpath", "erp"]
---

UBL 2.1 e-invoice intake with XSD validation, an EN 16931 rule in XPath, XSLT 3.0 to JSON and idempotent ERP booking.

Template `ubl-invoice-to-erp` of the [RMIA Template Reference](/projects/template-catalog), category **XML and JSONata**. To start a repository from it, see [Create from a template](/projects/tasks/create-from-a-template).

## How it works

A supplier invoice in UBL 2.1, as a Peppol access point or an e-invoicing
platform delivers it, becomes a supplier invoice in the ERP. The integration
refuses what is not UBL, checks that the totals add up, books each invoice once
even when the sender sends it again, and tells the sender when to come back if
the ERP cannot take it now.

`POST /api/invoices` (XML) → `validator` with the OASIS UBL 2.1 schemas →
XPath for the invoice number, the supplier VAT number and rule BR-CO-15 → idempotent consumer
on *VAT number:invoice number* → `xslt-saxon` to the ERP's JSON →
`POST {{erp.url}}/supplier-invoices` with that key as `Idempotency-Key` → 202.

### Files

Under `src/main/resources`, one file per route, error handling configuration and REST contract, all loaded by `camel.main.routes-include-pattern = classpath:routes/*.camel.yaml`.

| file | what it holds |
|---|---|
| `routes/beans.camel.yaml` | beans: `receivedInvoices` |
| `routes/configuration-erp-unavailable.camel.yaml` | error handling `erp-unavailable`: An ERP that cannot take the invoice now is asked again; when it still cannot, the invoice is forgotten as received and the sender is told to send i... |
| `routes/configuration-failures-go-to-the-caller.camel.yaml` | error handling `failures-go-to-the-caller`: The ERP call handles none of its errors, so that the receiving route retries it as a whole and answers for it. |
| `routes/invoices-api.camel.yaml` | REST contract: POST /api/invoices |
| `routes/route-receive-invoice.camel.yaml` | route `receive-invoice`: Checks a UBL invoice against the UBL 2.1 schema and a totals rule of EN 16931, drops one received already, and records the others in the ERP. |
| `routes/route-record-in-erp.camel.yaml` | route `record-in-erp`: Posts the invoice to the ERP with the supplier VAT number and the invoice number as its idempotency key; an ERP that is busy or down is retried by ... |
| `xslt/ubl-invoice-to-erp.xsl` | XSLT stylesheet |
| `xsd/common/` | XML Schema the documents are validated against: 14 files, as published |
| `xsd/maindoc/` | XML Schema the documents are validated against: 1 files, as published |
| `application.properties` | configuration, every value overridable per environment |

### Error handling

| the invoice | the sender gets |
|---|---|
| is not valid UBL 2.1 (element missing, wrong order, wrong type) | 400 `invoice.invalid`, with the schema errors |
| has totals that do not add up (BR-CO-15: amount with VAT ≠ amount without VAT + VAT) | 422 `invoice.totals` |
| was received already (same supplier VAT number and invoice number) | 200 `duplicate`; the ERP is not called again |
| is refused by the ERP (a 422 for a currency not bookable, an unknown supplier…) | 422 `invoice.refused_by_erp`, with the ERP's reason |
| finds the ERP down or busy (429, 5xx, network) | retried `erp.max-redeliveries` times, then 503 with `Retry-After: 120` |
| is booked | 202 `accepted`, with the ERP's invoice id |

An invoice answered 422 or 503 is forgotten as received. Sent again, once
fixed or once the ERP is back, it is processed and not taken for a duplicate.
Tested with an invoice sent twice (202 then 200, one ERP call), totals off by 10 €,
a missing `IssueDate`, an ERP refusing the currency, an ERP in maintenance, and
the last two sent again.

### The schemas

`xsd/` holds the UBL 2.1 schemas exactly as OASIS publishes them
(`docs.oasis-open.org/ubl/os-UBL-2.1/xsd`), that is `maindoc/UBL-Invoice-2.1.xsd` and
the `common/` schemas it includes. They check the structure; the business rules
of EN 16931 and Peppol (some 150 Schematron rules) are not all checked here —
BR-CO-15 is given as the example of a rule in XPath. A full check runs the
official Schematron, which Camel can do with the `schematron` component.

### The JSON the ERP receives

```json
{"invoiceNumber":"FA-2026-00418","issueDate":"2026-11-20","dueDate":"2026-12-20","typeCode":"380","currency":"EUR",
 "purchaseOrder":"PO-778812","supplier":{"name":"Ateliers Durand SAS","vatId":"FR32412345678","country":"FR"},
 "buyer":{"name":"Firefly Industries SA","vatId":"FR58552987654","country":"FR"},"paymentIban":"FR7630006000011234567890189",
 "lines":[{"line":"1","sku":"BR-INOX-DN50","description":"Bride inox DN50","quantity":25,"unit":"C62","unitPrice":45,"netAmount":1125,"vatRate":20}],
 "totals":{"net":1475,"vat":295,"gross":1770,"payable":1770}}
```

Written by `xslt/ubl-invoice-to-erp.xsl`, XSLT 3.0 run by Saxon, which builds
maps and arrays and writes them with `xsl:output method="json"`.

### Things worth knowing

- The schema messages follow the language of the JVM; set `-Duser.language=en` for English messages.
- The memory of received invoices is the bean `receivedInvoices`, 10,000
  entries kept in memory. A restart forgets it, and the ERP's `Idempotency-Key`
  is then what prevents a double booking.
- Invoices often carry the PDF as an embedded attachment, base64 in the XML, which is why
  `quarkus.http.limits.max-body-size` is raised to 20 MB.

### Deploying on RMIA Platform

See [How to use](#how-to-use). Publish the API on a gateway in API Manager, with
mutual TLS or a token for the access point that calls it.

## How to use

Every RMIA template is used the same way. A repository is created from it, adapted, then deployed as an integration whose settings — properties, secrets, storage, replicas — are given per environment. Only the values differ, listed below.

### Create the project

1. In **Integration Fabric**, go to **Integrations**, create a repository and choose **Create routes from template**.
2. In **Template Selection**, search for *UBL E-Invoices to the ERP*, or filter on the **RMIA** source, and select it. **What's included** lists what it brings.
3. In **Repo Configuration**, name the repository after what it will do in your company — `supplier-einvoices`, not `ubl-invoice-to-erp` — then create. The Web IDE opens on it.
4. Adapt the routes to your systems if needed. The files and their roles are listed on the [Home](#how-it-works) page. Commit.

The repository is a copy, so later changes to the template do not reach it.

### Before the first deployment

- **Secrets** — a stored configuration in Secret Manager holding `ERP_TOKEN`, available in the environment.
- **Network** — the systems the integration calls reachable from the environment, through a private link for a system inside the company network.

### Deploy it

1. In **Runtime Manager**, go to **Integrations**, choose **Create Integration**, set **Source mode** to **Git** and choose the repository, then a branch in development or a release in test and production.
2. Keep **Expose HTTP Endpoint** on, then create.
3. Choose **Bind to environment**.
4. Under **Add Capability**, **Configuration**, add a property file holding the values of the table below for this environment.
5. Under **Add Capability**, **Environment**, add one line per secret, read from the stored configuration — `ERP_TOKEN=secret:<configuration>/<key>`.
6. In **Overview**, open the **Scaling** tab and set the replicas — one; with more, the ERP Idempotency-Key is what refuses an invoice sent to two replicas at once.
7. Choose **Apply changes**. The environment builds the image from the repository and starts the integration.
8. To call it from outside the environment, publish it on a gateway in **API Manager**.

A property changed later is applied when the integration restarts; with **Hot Reload** on, a change of the property file restarts it.

### Properties

The values in `application.properties` are defaults for running the project locally. In an environment, each is overridden by the property file of the integration, so write there only what differs.

| property | default | definition | explanation | how to change it |
|---|---|---|---|---|
| `quarkus.http.limits.max-body-size` | `20M` | Largest request body accepted. | Raised for invoices that carry their PDF inside the XML; a larger body is refused with 413. | Property file of the integration; the default suits most cases |
| `erp.url` | `https://erp.example.internal/erp/v1` | Base address of the ERP API. | The invoices are posted to `<url>/supplier-invoices`. | Property file of the integration, one per environment |
| `erp.token` | `${ERP_TOKEN:}` | Bearer token of the ERP API. | Read from the environment, never written in the file. | Stored configuration in Secret Manager, given to the integration as the environment variable `ERP_TOKEN` |
| `erp.timeout` | `10000` | Milliseconds before an ERP call is abandoned and retried. | Keep the retries within the timeout of the sender. | Property file of the integration; the default suits most cases |
| `erp.max-redeliveries` | `3` | Retries of an ERP call that failed for now (429, 5xx, network). | After them, the sender gets 503 with `Retry-After: 120`. | Property file of the integration; the default suits most cases |
| `erp.redelivery-delay` | `1000` | Milliseconds before the first retry, doubled each time. | — | Property file of the integration; the default suits most cases |

#### Properties of the project

Kept as they are; listed so that their role is known.

| property | value | definition | explanation |
|---|---|---|---|
| `camel.main.routes-include-pattern` | `classpath:routes/*.camel.yaml` | Files Camel loads as routes. | Every `routes/*.camel.yaml` file is loaded; a route written elsewhere is ignored. |
| `camel.rest.component` | `platform-http` | HTTP server the REST DSL runs on. | `platform-http` is the server of the runtime, the one the platform exposes. |
| `quarkus.http.port` | `8080` | Port the integration listens on. | The platform routes the traffic of the integration to this port. |
| `quarkus.otel.metrics.enabled` | `true` | Exports the metrics through OpenTelemetry. | RMIA Observe reads the route and JVM metrics from there. |

### Changing more than a value

- **A system, a path, a mapping** — change the route or the mapping file in the repository, commit, and apply a new build, because a property changes a value and leaves the flow as it is.
- **A property of your own** — add it to `application.properties` with a default, read it as `{{name}}` in a route, and set it per environment like the others.
- **A Camel component option** — any `camel.component.<component>.<option>` written in the property file configures that component, without changing the routes.
- **The error handling** — in the `configuration-*.camel.yaml` files, which set the exceptions retried, their number and delay, and where a message goes after them.

## Enterprise use cases

The template takes in structured supplier invoices and books them, which
e-invoicing mandates make an everyday flow in Europe.

### Supplier invoices under the French e-invoicing reform (any company in France)

From September 2026, companies in France receive their supplier invoices
electronically, through a certified platform (plateforme agréée), in UBL,
CII or Factur-X. Accounts payable wants them in the ERP without retyping.

| Role | System | Hosting | Protocol |
|---|---|---|---|
| Sender | Certified e-invoicing platform | SaaS | HTTPS, UBL 2.1, OAuth 2 or mutual TLS |
| Target | ERP accounts payable (Sage, Cegid, SAP Business One, Odoo…) | On-premise or SaaS | HTTPS, JSON |

- **Adapt** — the ERP endpoint and the JSON of the stylesheet; the French
  extension (CIUS) checks with its Schematron.
- **Why this template** — an invoice the platform delivers twice is booked once;
  an ERP in its closing window answers 503 and the platform delivers again.

### Peppol invoices for the public sector (public administration, suppliers of the state)

Belgian, Dutch, Nordic and many other public buyers receive Peppol BIS Billing
3.0 invoices through their access point.

| Role | System | Hosting | Protocol |
|---|---|---|---|
| Sender | Peppol access point | SaaS | AS4 on the Peppol network, then HTTPS to the integration |
| Target | Financial management system | On-premise, often legacy | HTTPS through a private link |

- **Adapt** — the full Peppol Schematron for the business rules; the buyer
  reference (`BuyerReference`) used to route the invoice to the right budget.

### Freight invoices from carriers (logistics, manufacturing)

Carriers bill each shipment; hundreds of small invoices a day, checked against
the transport orders.

| Role | System | Hosting | Protocol |
|---|---|---|---|
| Sender | Carriers' billing systems, through an e-invoicing network | SaaS | HTTPS, UBL 2.1 |
| Target | Freight audit module of the TMS | Cloud | HTTPS, JSON |

- **Adapt** — the order reference mapped to the shipment id; a rule in XPath
  that refuses an invoice without it.

### When it does not fit

- When invoices arrive as PDF only, an OCR or capture service comes first.
- For documents that are orders or despatch advices, see [`xml-content-router`](/projects/templates/xml-content-router).
