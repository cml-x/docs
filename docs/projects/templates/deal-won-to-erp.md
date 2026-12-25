---
title: "Won CRM Deal to ERP Invoice"
sidebar_label: "Won CRM Deal to ERP Invoice"
description: "Won CRM deal to ERP invoice, with the customer found or created, an invoice with an Idempotency-Key, its number written back on the deal, refusals parked."
keywords: ["apache camel", "camel yaml dsl", "integration template", "crm", "erp", "orchestration", "idempotency", "kafka"]
---

Won deal to ERP invoice by multi-step orchestration with an idempotency key, retries and parking.

Template `deal-won-to-erp` of the [RMIA Template Reference](/projects/template-catalog), category **CRM**. To start a repository from it, see [Create from a template](/projects/tasks/create-from-a-template).

## How it works

A deal won in the CRM must become an invoice in the ERP, and sales must see the
invoice number on the deal. Three systems, three steps, each of which can fail.
The integration runs the steps in order, retries the whole deal when a system
fails for now, parks it with the reason when a system refuses it, and makes sure
that running a deal again never creates a second customer or a second invoice.

### Files

Under `src/main/resources`, one file per route, error handling configuration and REST contract, all loaded by `camel.main.routes-include-pattern = classpath:routes/*.camel.yaml`.

| file | what it holds |
|---|---|
| `routes/configuration-deal-failures.camel.yaml` | error handling `deal-failures`: A refusal from the ERP or the CRM is parked at once, since sending it again would get the same answer; a failure is retried with an exponential bac... |
| `routes/configuration-failures-go-to-the-caller.camel.yaml` | error handling `failures-go-to-the-caller`: The steps of a deal handle none of their errors, so that the consuming route retries the deal as a whole. |
| `routes/route-consume-deals.camel.yaml` | route `consume-deals`: Takes the won deals from the CRM events and turns each into a customer and an invoice in the ERP, then writes the invoice number back on the deal. |
| `routes/route-create-erp-invoice.camel.yaml` | route `create-erp-invoice`: Creates the invoice of the deal. |
| `routes/route-ensure-erp-customer.camel.yaml` | route `ensure-erp-customer`: Finds the ERP customer of the CRM account, or creates it. |
| `routes/route-http-call.camel.yaml` | route `http-call`: One call to the ERP or the CRM. |
| `routes/route-invoice-won-deal.camel.yaml` | route `invoice-won-deal`: The three steps of a won deal, in order. |
| `routes/route-park-deal.camel.yaml` | route `park-deal`: Puts a deal that could not be invoiced on the parked topic, as it was received, with the reason, for someone to look at and replay. |
| `routes/route-write-invoice-on-deal.camel.yaml` | route `write-invoice-on-deal`: Writes the invoice number on the CRM deal. |
| `mapping/invoice.jsonata` | JSONata mapping |
| `application.properties` | configuration, every value overridable per environment |

### Error handling

| what happens | what the route does |
|---|---|
| the ERP refuses the invoice (422, currency not invoiceable) | parked at once with the ERP's answer; sending it again would get the same refusal |
| the CRM is down when the invoice number is written | the deal is retried `deal.max-redeliveries` times, then parked |
| a deal is retried after the invoice was created | the ERP sees the same `Idempotency-Key` and returns the same invoice |
| a deal is retried after the customer was created | the lookup finds the customer created the first time |
| a lost deal, or any other event | ignored |

#### Why each step can run again

Retrying the deal as a whole is simple and safe only because each step is
idempotent. The customer is looked up before it is created, the invoice carries
the deal id as its `Idempotency-Key`, and writing the same invoice number on the
deal twice changes nothing. In a test, a deal whose CRM update kept
failing was retried four times, and the ERP received four invoice requests with
the same key.

#### Two kinds of exception

The shared `http-call` turns an answer into one of two exceptions, and the route
configuration treats them differently: `IllegalStateException` is retried,
`IllegalArgumentException` is not. Choosing the exception is choosing the policy.

### Configuration

| property | default | what it is |
|---|---|---|
| `kafka.brokers` / `kafka.topic.deals` / `kafka.group-id` | `localhost:9092` / `crm.deals` / `deal-won-to-erp` | consumed events |
| `kafka.topic.parked` | `crm.deals.parked` | parked deals |
| `erp.url` / `erp.token` | `https://erp.example.internal/erp/v1` / `${ERP_TOKEN}` | ERP API |
| `crm.url` / `crm.token` | `https://api.crm.example/crm/v1` / `${CRM_TOKEN}` | CRM API |
| `deal.max-redeliveries` / `deal.redelivery-delay` / `deal.max-redelivery-delay` | `3` / `2000` / `60000` | retries |

The query string of a call travels in the `CamelHttpQuery` header. Written into
the URL given to `toD`, it got mixed with the endpoint's own options.

### Deploying on RMIA Platform

Create the integration from this template, keep the ERP and CRM tokens in
Secret Manager as `ERP_TOKEN` and `CRM_TOKEN`, and watch the parked topic, where a
deal is a sale not invoiced yet.

## How to use

Every RMIA template is used the same way. A repository is created from it, adapted, then deployed as an integration whose settings — properties, secrets, storage, replicas — are given per environment. Only the values differ, listed below.

### Create the project

1. In **Integration Fabric**, go to **Integrations**, create a repository and choose **Create routes from template**.
2. In **Template Selection**, search for *Won CRM Deal to ERP Invoice*, or filter on the **RMIA** source, and select it. **What's included** lists what it brings.
3. In **Repo Configuration**, name the repository after what it will do in your company — `deals-to-invoices`, not `deal-won-to-erp` — then create. The Web IDE opens on it.
4. Adapt the routes to your systems if needed. The files and their roles are listed on the [Home](#how-it-works) page. Commit.

The repository is a copy, so later changes to the template do not reach it.

### Before the first deployment

- **Secrets** — a stored configuration in Secret Manager holding `ERP_TOKEN`, `CRM_TOKEN`, available in the environment.
- **Kafka topics** — the topics named by `kafka.topic.parked`, created on the cluster.
- **Network** — the systems the integration calls reachable from the environment, through a private link for a system inside the company network.

### Deploy it

1. In **Runtime Manager**, go to **Integrations**, choose **Create Integration**, set **Source mode** to **Git** and choose the repository, then a branch in development or a release in test and production.
2. Turn **Expose HTTP Endpoint** off — this integration answers no HTTP call except its health checks — then create.
3. Choose **Bind to environment**.
4. Under **Add Capability**, **Configuration**, add a property file holding the values of the table below for this environment.
5. Under **Add Capability**, **Environment**, add one line per secret, read from the stored configuration — `ERP_TOKEN=secret:<configuration>/<key>`, `CRM_TOKEN=secret:<configuration>/<key>`.
6. In **Overview**, open the **Scaling** tab and set the replicas — up to the partitions of the deals topic.
7. Choose **Apply changes**. The environment builds the image from the repository and starts the integration.

A property changed later is applied when the integration restarts; with **Hot Reload** on, a change of the property file restarts it.

### Properties

The values in `application.properties` are defaults for running the project locally. In an environment, each is overridden by the property file of the integration, so write there only what differs.

| property | default | definition | explanation | how to change it |
|---|---|---|---|---|
| `kafka.brokers` | `localhost:9092` | Kafka bootstrap servers. | Comma-separated `host:port`. A secured cluster also needs `camel.component.kafka.security-protocol`, `sasl-mechanism` and `sasl-jaas-config` in the same property file, the JAAS configuration from a stored configuration. | Property file of the integration, one per environment |
| `kafka.topic.deals` | `crm.deals` | Topic of the CRM deal events. | The topic [`crm-webhook-to-kafka`](/projects/templates/crm-webhook-to-kafka) publishes to. | Property file of the integration, one per environment |
| `kafka.group-id` | `deal-won-to-erp` | Consumer group. | Keep it across deployments, because a new group starts from the oldest event and invoices again what it finds. | Property file of the integration, one per environment |
| `kafka.topic.parked` | `crm.deals.parked` | Topic of the deals that could not be invoiced. | Watch it, since a deal there is a sale not invoiced. | Property file of the integration, one per environment |
| `erp.url` | `https://erp.example.internal/erp/v1` | Base address of the ERP API. | — | Property file of the integration, one per environment |
| `erp.token` | `${ERP_TOKEN:}` | Bearer token of the ERP API. | Read from the environment, never written in the file. | Stored configuration in Secret Manager, given to the integration as the environment variable `ERP_TOKEN` |
| `crm.url` | `https://api.crm.example/crm/v1` | Base address of the CRM API. | The routes add the paths of the API (`/contacts`, `/leads`, `/deals`) to it. | Property file of the integration, one per environment |
| `crm.token` | `${CRM_TOKEN:}` | Bearer token of the CRM API. | Sent as `Authorization: Bearer`. A CRM that issues OAuth tokens needs a token refreshed outside the integration, or a call to its token endpoint added before each call. | Stored configuration in Secret Manager, given to the integration as the environment variable `CRM_TOKEN` |
| `deal.max-redeliveries` | `3` | Retries of a deal whose step failed for now. | After them, the deal is parked. | Property file of the integration; the default suits most cases |
| `deal.redelivery-delay` | `2000` | Milliseconds before the first retry, doubled each time. | — | Property file of the integration; the default suits most cases |
| `deal.max-redelivery-delay` | `60000` | Longest delay between two retries. | — | Property file of the integration; the default suits most cases |

#### Properties of the project

Kept as they are; listed so that their role is known.

| property | value | definition | explanation |
|---|---|---|---|
| `camel.main.routes-include-pattern` | `classpath:routes/*.camel.yaml` | Files Camel loads as routes. | Every `routes/*.camel.yaml` file is loaded; a route written elsewhere is ignored. |
| `quarkus.kafka.devservices.enabled` | `false` | Stops Quarkus from starting a Kafka container of its own in dev mode. | The integration always uses the brokers it is given. |
| `quarkus.otel.metrics.enabled` | `true` | Exports the metrics through OpenTelemetry. | RMIA Observe reads the route and JVM metrics from there. |

### Changing more than a value

- **A system, a path, a mapping** — change the route or the mapping file in the repository, commit, and apply a new build, because a property changes a value and leaves the flow as it is.
- **A property of your own** — add it to `application.properties` with a default, read it as `{{name}}` in a route, and set it per environment like the others.
- **A Camel component option** — any `camel.component.<component>.<option>` written in the property file configures that component, without changing the routes.
- **The error handling** — in the `configuration-*.camel.yaml` files, which set the exceptions retried, their number and delay, and where a message goes after them.

## Enterprise use cases

The template runs a business process across several systems — here from the sale to the invoice — so that each step can be retried without doing it twice.

### Quote to cash for a B2B software company (software, services)

A deal won in the CRM must become a customer and an invoice in the ERP, and the account manager must see the invoice number on the deal. It used to be done by hand by finance.

| Role | System | Hosting | Protocol |
|---|---|---|---|
| Source | Deal events from the CRM, through [`crm-webhook-to-kafka`](/projects/templates/crm-webhook-to-kafka) | Kafka | Kafka |
| ERP | Odoo, NetSuite, Sage or Business Central | SaaS | HTTPS, REST, token |
| CRM | CRM, to write the invoice number back | SaaS | HTTPS, REST |

- **Adapt** — the ERP's customer and invoice endpoints, the invoice mapping (lines, taxes, payment terms).
- **Why this template** — an ERP outage delays the invoice instead of losing it; a retried deal never creates a second invoice, thanks to the `Idempotency-Key`.

### Signed contracts to an on-premise ERP (industrial equipment)

Contracts signed electronically must open a sales order in an on-premise ERP, which exposes a REST layer in front of an older application.

| Role | System | Hosting | Protocol |
|---|---|---|---|
| Source | E-signature events | SaaS, through Kafka | Kafka |
| ERP | REST layer of an on-premise ERP (SAP through a gateway, Infor, a home-grown ERP) | On-premise, legacy behind REST | HTTPS through a private link |

- **Adapt** — the ERP has no idempotency key, so look the order up by contract number before creating it, as the customer step does.

### Subscriptions to the billing platform (telecom, media)

A subscription sold in the CRM must be created in the subscription billing platform, then its id written on the CRM account.

| Role | System | Hosting | Protocol |
|---|---|---|---|
| Source | CRM events | Kafka | Kafka |
| Billing | Subscription billing (Zuora, Chargebee…) | SaaS | HTTPS, REST |
| CRM | CRM | SaaS | HTTPS, REST |

- **Adapt** — the steps, which are account, subscription and write-back; the parked topic watched by billing operations.

### When it does not fit

- When one call is enough, see [`kafka-to-https`](/projects/templates/kafka-to-https).
- The process waits for people, days long. A workflow engine fits better than a route.
