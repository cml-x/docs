---
title: "E-Commerce Orders to a Canonical Model"
sidebar_label: "E-Commerce Orders to a Canonical Model"
description: "Shopify, WooCommerce and Magento 2 order webhooks mapped to one canonical order with one JSONata mapping per source, chosen at run time, and JSON Schema."
keywords: ["apache camel", "camel yaml dsl", "integration template", "jsonata", "canonical-model", "e-commerce", "webhook", "kafka"]
---

Canonical order model from several e-commerce platforms with one JSONata mapping per source, chosen at run time.

Template `canonical-order-hub` of the [RMIA Template Reference](/projects/template-catalog), category **XML and JSONata**. To start a repository from it, see [Create from a template](/projects/tasks/create-from-a-template).

## How it works

A retailer sells through several shops — a Shopify store, a WooCommerce site, a
Magento 2 B2B portal — each sending its orders in its own format. The order
management, the warehouse and finance should know one order format, not three.
The hub maps each webhook to the canonical order with the mapping of its source,
checks the result against the canonical schema, and publishes it.

`POST /webhooks/orders/{source}` → source in `hub.sources`, otherwise 404 →
`toD jsonata:mapping/${source}.jsonata` → `json-validator` with
`schema/canonical-order.schema.json` → `kafka:{{kafka.topic}}`, key
`<source>:<order id>` → 202.

### Files

Under `src/main/resources`, one file per route, error handling configuration and REST contract, all loaded by `camel.main.routes-include-pattern = classpath:routes/*.camel.yaml`.

| file | what it holds |
|---|---|
| `routes/configuration-kafka-unavailable.camel.yaml` | error handling `kafka-unavailable`: When Kafka cannot take the order, the shop is told to send the webhook again, which every shop platform does on its own for a while. |
| `routes/orders-webhooks-api.camel.yaml` | REST contract: POST /webhooks/orders/\{source\} |
| `routes/route-receive-order.camel.yaml` | route `receive-order`: Maps the order of any known shop to the canonical order with the mapping of its source, checks the result against the canonical schema, and publish... |
| `mapping/magento.jsonata` | JSONata mapping |
| `mapping/shopify.jsonata` | JSONata mapping |
| `mapping/woocommerce.jsonata` | JSONata mapping |
| `schema/canonical-order.schema.json` | JSON Schema the input is validated against |
| `application.properties` | configuration, every value overridable per environment |

### Error handling

| what happens | the shop gets |
|---|---|
| a source not in `hub.sources` | 404 `source.unknown` |
| the mapped order does not follow the canonical schema (an e-mail address that is not one, no line…) | 422 `order.not_canonical` with the schema errors |
| Kafka cannot take the order within `kafka.max-block-ms` | 503 with `Retry-After: 60` |
| published | 202 with the canonical `orderId` |

Shops resend a webhook that failed, each in its own way. Shopify retries over
several hours, WooCommerce disables a webhook after five failures in a row. A 422 is a
mapping to fix, not a call to retry, so watch `order.not_canonical` in the logs.

The tests covered a Shopify, a WooCommerce and a Magento 2 order to the same canonical
form, an unknown source, a Shopify order with an invalid e-mail address, and
Kafka paused (503 after 10 s, then 202 once it was back).

### The mappings

| source | what the mapping handles |
|---|---|
| `shopify.jsonata` | prices as strings, shipping under `total_shipping_price_set.shop_money`, e-mail lower-cased |
| `woocommerce.jsonata` | `date_created_gmt` without zone, made UTC; item totals from `line_items.subtotal` |
| `magento.jsonata` | the child items of a configurable product (`parent_item_id`) left out, so that a product is not counted twice; address under `extension_attributes.shipping_assignments` |

To add a shop, write `mapping/<source>.jsonata`, add the name to `hub.sources`,
and give the shop the address `/webhooks/orders/<source>`.

### Things worth knowing

- `toD` builds one endpoint per mapping, kept and reused, so the mappings are
  compiled once for all orders.
- Shopify and WooCommerce sign their webhooks with an HMAC-SHA256 of the body
  (`X-Shopify-Hmac-Sha256`, `X-WC-Webhook-Signature`). The YAML DSL has no HMAC
  function, so check the signature at the gateway, or add a small processor.
- The canonical `orderId` is `<source>:<id>`, unique across shops; consumers use
  it to recognise an order sent twice.

### Deploying on RMIA Platform

See [How to use](#how-to-use). Publish `/webhooks/orders/*` on a gateway in API
Manager.

## How to use

Every RMIA template is used the same way. A repository is created from it, adapted, then deployed as an integration whose settings — properties, secrets, storage, replicas — are given per environment. Only the values differ, listed below.

### Create the project

1. In **Integration Fabric**, go to **Integrations**, create a repository and choose **Create routes from template**.
2. In **Template Selection**, search for *E-Commerce Orders to a Canonical Model*, or filter on the **RMIA** source, and select it. **What's included** lists what it brings.
3. In **Repo Configuration**, name the repository after what it will do in your company — `shop-orders-hub`, not `canonical-order-hub` — then create. The Web IDE opens on it.
4. Adapt the routes to your systems if needed. The files and their roles are listed on the [Home](#how-it-works) page. Commit.

The repository is a copy, so later changes to the template do not reach it.

### Before the first deployment

- **Kafka topics** — the topics named by `kafka.topic`, created on the cluster.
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
| `hub.sources` | `shopify,woocommerce,magento` | Sources accepted, comma-separated. | Each needs its `mapping/<source>.jsonata`; the shop calls `/webhooks/orders/<source>`. | Property file of the integration, one per environment |
| `kafka.brokers` | `localhost:9092` | Kafka bootstrap servers. | Comma-separated `host:port`. A secured cluster also needs `camel.component.kafka.security-protocol`, `sasl-mechanism` and `sasl-jaas-config` in the same property file, the JAAS configuration from a stored configuration. | Property file of the integration, one per environment |
| `kafka.topic` | `orders.canonical` | Topic of the canonical orders. | Keyed by `<source>:<order id>`. | Property file of the integration, one per environment |
| `kafka.max-block-ms` | `5000` | Milliseconds a publication waits for Kafka metadata. | Kept short so that the shop gets 503 before its own timeout. | Property file of the integration; the default suits most cases |
| `kafka.request-timeout-ms` | `5000` | Milliseconds a request waits for the broker. | — | Property file of the integration; the default suits most cases |
| `kafka.delivery-timeout-ms` | `10000` | Milliseconds a record may take to be delivered. | — | Property file of the integration; the default suits most cases |

#### Properties of the project

Kept as they are; listed so that their role is known.

| property | value | definition | explanation |
|---|---|---|---|
| `camel.main.routes-include-pattern` | `classpath:routes/*.camel.yaml` | Files Camel loads as routes. | Every `routes/*.camel.yaml` file is loaded; a route written elsewhere is ignored. |
| `camel.rest.component` | `platform-http` | HTTP server the REST DSL runs on. | `platform-http` is the server of the runtime, the one the platform exposes. |
| `quarkus.http.port` | `8080` | Port the integration listens on. | The platform routes the traffic of the integration to this port. |
| `quarkus.otel.metrics.enabled` | `true` | Exports the metrics through OpenTelemetry. | RMIA Observe reads the route and JVM metrics from there. |
| `quarkus.kafka.devservices.enabled` | `false` | Stops Quarkus from starting a Kafka container of its own in dev mode. | The integration always uses the brokers it is given. |

### Changing more than a value

- **A system, a path, a mapping** — change the route or the mapping file in the repository, commit, and apply a new build, because a property changes a value and leaves the flow as it is.
- **A property of your own** — add it to `application.properties` with a default, read it as `{{name}}` in a route, and set it per environment like the others.
- **A Camel component option** — any `camel.component.<component>.<option>` written in the property file configures that component, without changing the routes.
- **The error handling** — in the `configuration-*.camel.yaml` files, which set the exceptions retried, their number and delay, and where a message goes after them.

## Enterprise use cases

The template gives the company one order model, whatever shop the order comes
from.

### Several shops, one order management (retail, direct-to-consumer brands)

A brand runs a Shopify store for consumers, a WooCommerce site for a second
brand, and a Magento 2 portal for its retailers. The OMS, the warehouse and
finance used to need three connectors each.

| Role | System | Hosting | Protocol |
|---|---|---|---|
| Sources | Shopify, WooCommerce, Magento 2 | SaaS, hosted WordPress, managed hosting | HTTPS webhooks, JSON |
| Target | Kafka `orders.canonical`, read by the OMS, the WMS and finance | Cloud | Kafka |

- **Adapt** — the canonical schema to the company's order model; the HMAC
  checks at the gateway.
- **Why this template** — adding a fourth shop is one mapping file.

### Marketplaces next to the own shop (retail)

Orders also come from marketplaces through a connector that relays them as
webhooks.

| Role | System | Hosting | Protocol |
|---|---|---|---|
| Sources | Own shop, marketplace connector (Amazon, Zalando, Cdiscount…) | SaaS | HTTPS, JSON |
| Target | Kafka, read by the OMS | Cloud | Kafka |

- **Adapt** — one mapping per marketplace as the connector delivers it; the
  marketplace's order id kept for the after-sales service.

### Acquired brands on other platforms (groups after an acquisition)

A group buys brands that keep their platform for a few years.

| Role | System | Hosting | Protocol |
|---|---|---|---|
| Sources | The acquired brands' shops | SaaS or self-hosted | HTTPS, JSON |
| Target | The group's order platform | Cloud | Kafka |

- **Adapt** — a mapping per brand; the source name in the order id, so that
  numbers that collide across brands stay distinct.

### When it does not fit

- When the orders arrive as XML (EDI, UBL), see [`xml-content-router`](/projects/templates/xml-content-router).
- For an order that must be stored and answered once per request key, see [`order-intake-api`](/projects/templates/order-intake-api).
