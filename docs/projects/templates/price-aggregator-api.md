---
title: "Supplier Price Aggregator API"
sidebar_label: "Supplier Price Aggregator API"
description: "Supplier price API by parallel scatter-gather with a timeout, every answer in one format, best sellable offer and the suppliers left out."
keywords: ["apache camel", "camel yaml dsl", "integration template", "api", "scatter-gather", "multicast", "timeout", "jsonata"]
---

Supplier price aggregation API with parallel scatter-gather, a timeout and partial answers.

Template `price-aggregator-api` of the [RMIA Template Reference](/projects/template-catalog), category **APIs**. To start a repository from it, see [Create from a template](/projects/tasks/create-from-a-template).

## How it works

One request, several suppliers, each with its own API and format, each with its
own bad days. The API asks them all in parallel, gives up on the slow ones after
a timeout, puts every answer in one format, and returns the best offer that can
be sold, saying which suppliers were left out.

### Files

Under `src/main/resources`, one file per route, error handling configuration and REST contract, all loaded by `camel.main.routes-include-pattern = classpath:routes/*.camel.yaml`.

| file | what it holds |
|---|---|
| `routes/prices-api.camel.yaml` | REST contract: GET /api/prices/\{sku\} |
| `routes/route-ask-supplier.camel.yaml` | route `ask-supplier`: Asks one supplier and turns its answer, whatever its format, into an offer in the common format; a supplier that fails gives an offer marked unavai... |
| `routes/route-quote.camel.yaml` | route `quote`: Asks every supplier for its price at the same time, waits no longer than the timeout, and answers with the best available offer and the suppliers t... |
| `mapping/quote.jsonata` | JSONata mapping |
| `mapping/supplier-contoso.jsonata` | JSONata mapping |
| `mapping/supplier-fabrikam.jsonata` | JSONata mapping |
| `mapping/supplier-northwind.jsonata` | JSONata mapping |
| `mapping/supplier-tailspin.jsonata` | JSONata mapping |
| `application.properties` | configuration, every value overridable per environment |

### What the answer says

```json
{
  "sku": "SKU-1",
  "best": {"supplier":"northwind","status":"ok","price":12.5,"currency":"EUR","available":true},
  "offers": [
    {"supplier":"northwind","status":"ok","price":12.5,"currency":"EUR","available":true},
    {"supplier":"fabrikam","status":"unavailable","httpStatus":500},
    {"supplier":"tailspin","status":"ok","price":13.1,"currency":"EUR","available":false}
  ],
  "missing": ["contoso"]
}
```

| supplier | what happened | where it shows |
|---|---|---|
| answered in time, in stock | candidate for `best` | `offers`, `status: ok` |
| answered, out of stock | not a candidate | `offers`, `available: false` |
| answered with an error | not a candidate | `offers`, `status: unavailable` |
| unreachable | not a candidate | `offers`, `status: unreachable` |
| too slow | left out when the timeout falls | `missing` |

The answer comes back in at most `suppliers.timeout` plus the processing time,
whatever the slowest supplier does. Contoso, cheaper but too slow in this
example, does not hold the answer back.

### Adding a supplier

1. Add a `pipeline` to the `multicast` in `routes/route-quote.camel.yaml`, with
   its name and its `suppliers.<name>.url`.
2. Add `mapping/supplier-<name>.jsonata` turning its answer into the common format.
3. Add its name to `suppliers.names`, so that it is reported when missing.

### Configuration

| property | default | what it is |
|---|---|---|
| `suppliers.timeout` | `2000` | ms waited for all suppliers |
| `suppliers.names` | `northwind,contoso,fabrikam,tailspin` | expected suppliers, for `missing` |
| `suppliers.<name>.url` | `https://api.<name>.example` | base URL of each supplier |

### Things worth knowing

- A `pipeline` groups steps into one branch of the `multicast`; without it,
  each step would be a branch of its own.
- A property placeholder `{{…}}` in a text that also ends with `}}` confuses the
  placeholder parser; the supplier names are read into a property first.

### Deploying on RMIA Platform

Create the integration from this template, set the supplier URLs for each
environment, keep their credentials in Secret Manager, and publish the API on a
gateway in API Manager.

## How to use

Every RMIA template is used the same way. A repository is created from it, adapted, then deployed as an integration whose settings — properties, secrets, storage, replicas — are given per environment. Only the values differ, listed below.

### Create the project

1. In **Integration Fabric**, go to **Integrations**, create a repository and choose **Create routes from template**.
2. In **Template Selection**, search for *Supplier Price Aggregator API*, or filter on the **RMIA** source, and select it. **What's included** lists what it brings.
3. In **Repo Configuration**, name the repository after what it will do in your company — `parts-pricing-api`, not `price-aggregator-api` — then create. The Web IDE opens on it.
4. Adapt the routes to your systems if needed. The files and their roles are listed on the [Home](#how-it-works) page. Commit.

The repository is a copy, so later changes to the template do not reach it.

### Before the first deployment

- **Network** — the systems the integration calls reachable from the environment, through a private link for a system inside the company network.

### Deploy it

1. In **Runtime Manager**, go to **Integrations**, choose **Create Integration**, set **Source mode** to **Git** and choose the repository, then a branch in development or a release in test and production.
2. Keep **Expose HTTP Endpoint** on, then create.
3. Choose **Bind to environment**.
4. Under **Add Capability**, **Configuration**, add a property file holding the values of the table below for this environment.
5. In **Overview**, open the **Scaling** tab and set the replicas — two or more.
6. Choose **Apply changes**. The environment builds the image from the repository and starts the integration.
7. To call it from outside the environment, publish it on a gateway in **API Manager**.

A property changed later is applied when the integration restarts; with **Hot Reload** on, a change of the property file restarts it.

### Properties

The values in `application.properties` are defaults for running the project locally. In an environment, each is overridden by the property file of the integration, so write there only what differs.

| property | default | definition | explanation | how to change it |
|---|---|---|---|---|
| `suppliers.timeout` | `2000` | Milliseconds the API waits for the suppliers. | A supplier slower than this is reported in `missing`; the answer comes back on time anyway. | Property file of the integration; the default suits most cases |
| `suppliers.names` | `northwind,contoso,fabrikam,tailspin` | Suppliers expected in every answer. | Must match the pipelines of `route-quote.camel.yaml`. A supplier added here also needs its pipeline and its mapping. | Property file of the integration, one per environment |
| `suppliers.northwind.url` | `https://api.northwind.example` | Base address of the Northwind API. | Called as `<url>/prices/{sku}`. | Property file of the integration, one per environment |
| `suppliers.contoso.url` | `https://api.contoso.example` | Base address of the Contoso API. | Called as `<url>/prices/{sku}`. | Property file of the integration, one per environment |
| `suppliers.fabrikam.url` | `https://api.fabrikam.example` | Base address of the Fabrikam API. | Called as `<url>/prices/{sku}`. | Property file of the integration, one per environment |
| `suppliers.tailspin.url` | `https://api.tailspin.example` | Base address of the Tailspin API. | Called as `<url>/prices/{sku}`. | Property file of the integration, one per environment |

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

The template asks several systems the same question at once and answers in a fixed time with what came back, saying what did not.

### Spare parts pricing for after-sales (automotive, industrial equipment)

After-sales advisors quote a part to a customer on the phone. Four distributors sell it, each with its own API; the advisor cannot wait for the slowest.

| Role | System | Hosting | Protocol |
|---|---|---|---|
| Caller | After-sales application | Cloud | HTTPS, JSON |
| Suppliers | Distributor price APIs | SaaS, partners | HTTPS, JSON or XML, API keys |

- **Adapt** — one pipeline and one mapping per distributor; `suppliers.timeout` to what the advisor accepts.
- **Why this template** — the answer always comes back on time, with the distributors that answered and those that did not.

### Freight quotes from carriers (logistics)

A shipper compares the price and delay of several carriers for each shipment.

| Role | System | Hosting | Protocol |
|---|---|---|---|
| Caller | Transport management system | On-premise | HTTPS inside the network |
| Suppliers | Carrier rating APIs | SaaS | HTTPS, JSON |

- **Adapt** — the request built from weight, dimensions and destination instead of a SKU; `best` chosen on price or on delay.

### Room availability across hotel channels (travel)

A travel agency platform shows a hotel's best available rate across several channel managers.

| Role | System | Hosting | Protocol |
|---|---|---|---|
| Caller | Booking site | Cloud | HTTPS, JSON |
| Suppliers | Channel manager APIs, one legacy XML API | SaaS, one on-premise | HTTPS, JSON and XML |

- **Adapt** — an XSLT or JSONata mapping per channel; a cache at the gateway for repeated searches.

### When it does not fit

- When one backend is enough, see [`rest-to-https`](/projects/templates/rest-to-https).
- If the answers must all arrive, whatever the delay, use an aggregator over Kafka instead of a synchronous API.
