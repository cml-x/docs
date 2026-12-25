---
title: "Large XML Product Feed to Kafka"
sidebar_label: "Large XML Product Feed to Kafka"
description: "Large BMEcat XML catalogues streamed product by product to Kafka with a StAX tokenizer, Jackson XML, JSONata, constant memory, bad products set aside."
keywords: ["apache camel", "camel yaml dsl", "integration template", "xml", "bmecat", "streaming", "stax", "jsonata", "kafka"]
---

Streaming a large BMEcat XML catalogue to Kafka in constant memory with a StAX tokenizer, Jackson XML and JSONata.

Template `large-xml-feed-to-kafka` of the [RMIA Template Reference](/projects/template-catalog), category **XML and JSONata**. To start a repository from it, see [Create from a template](/projects/tasks/create-from-a-template).

## How it works

Suppliers send their catalogue as one XML file — BMEcat 2005 here, the format of
B2B catalogues in Europe — that can weigh gigabytes. Loading it whole would need
as much memory. The integration reads it as it streams, one `PRODUCT` element at
a time, turns each into a product event and publishes it, keyed by the
supplier's product id.

`file:` consumer → `split` streaming with `xtokenize` on `//b:PRODUCT` (StAX,
namespaces of the ancestors kept) → `jacksonXml` to a map → JSONata
`mapping/product.jsonata` → `kafka:{{kafka.topic}}`, key = `SUPPLIER_PID`.

### Files

Under `src/main/resources`, one file per route, error handling configuration and REST contract, all loaded by `camel.main.routes-include-pattern = classpath:routes/*.camel.yaml`.

| file | what it holds |
|---|---|
| `routes/configuration-failures-go-to-the-caller.camel.yaml` | error handling `failures-go-to-the-caller`: Publishing a product handles none of its errors, so that the feed route decides between the error topic and stopping the file. |
| `routes/configuration-feed-failures.camel.yaml` | error handling `feed-failures`: Kafka unreachable is retried, then stops the file, which is moved to .failed to be dropped again; products already published are published again th... |
| `routes/route-publish-product.camel.yaml` | route `publish-product`: Turns one BMEcat product into the product event of the catalogue and publishes it, keyed by the supplier's product id; a product that cannot be rea... |
| `routes/route-read-feed.camel.yaml` | route `read-feed`: Reads each catalogue file dropped in the input directory and splits it product by product as it streams, so that a file of any size is read in cons... |
| `mapping/product.jsonata` | JSONata mapping |
| `application.properties` | configuration, every value overridable per environment |

### Error handling

| what happens | what the integration does |
|---|---|
| a product without `SUPPLIER_PID`, or without a valid `net_list` price | the product goes to `kafka.error-topic` as XML, with `x-feed-file`, `x-feed-item` (its position) and `x-rejection-reason`; the file carries on |
| the file is cut or not well-formed | the products before the fault are published; the file moves to `.failed/` |
| Kafka unreachable | retried `kafka.max-redeliveries` times, then the file stops and moves to `.failed/` |
| the file is read to the end | it moves to `.done/<date>/` |

A file moved back from `.failed/` is read again from the start. Products
published already are published again, under the same key, and a compacted
topic keeps the last one.

#### Why the bad product is caught in the route, not by onException

The split stops on the first failure when `stopOnException` is on — and that
includes a failure handled by `onException`. A bad product handled that way
ended the whole file after it, as the tests showed. The mapping is in a
`doTry` instead; only a Kafka failure, left unhandled, stops the file.

### Size and speed

In a test with 50,000 products (a 42 MB file) and the heap limited to 128 MB, the
file was read to the end with no memory error and the heap stayed below 25 MB. 10,000 products take about 50 s
against the local test broker, some 190 products per second.

`kafka.linger-ms` is 0 on purpose. Each product is sent and acknowledged before
the next; the Kafka 4 client waits 5 ms by default before a send, to batch it
with others, and that wait is spent on every product when there is nothing to
batch. 10,000 products took 180 s with it, 43 s without.

### Things worth knowing

- `readLock: changed` and `feed.read-lock-min-age` wait until a file has stopped
  growing, so that a supplier uploading a large file is not read half-way.
- Jackson reads repeated elements (two `PRODUCT_PRICE`) as a list and a single
  one as an object; the JSONata paths work with both. The text of an element that
  has attributes (`<INTERNATIONAL_PID type="gtin">`) is under the empty key,
  read with `$lookup($gtin, "")`.

### Deploying on RMIA Platform

See [How to use](#how-to-use). Mount a volume for the input directory, shared
with the SFTP or the upload that receives the catalogues.

## How to use

Every RMIA template is used the same way. A repository is created from it, adapted, then deployed as an integration whose settings — properties, secrets, storage, replicas — are given per environment. Only the values differ, listed below.

### Create the project

1. In **Integration Fabric**, go to **Integrations**, create a repository and choose **Create routes from template**.
2. In **Template Selection**, search for *Large XML Product Feed to Kafka*, or filter on the **RMIA** source, and select it. **What's included** lists what it brings.
3. In **Repo Configuration**, name the repository after what it will do in your company — `supplier-catalogues`, not `large-xml-feed-to-kafka` — then create. The Web IDE opens on it.
4. Adapt the routes to your systems if needed. The files and their roles are listed on the [Home](#how-it-works) page. Commit.

The repository is a copy, so later changes to the template do not reach it.

### Before the first deployment

- **Kafka topics** — the topics named by `kafka.topic`, `kafka.error-topic`, created on the cluster.
- **Storage** — a volume for `feed.input.dir`, where the catalogues are dropped.
- **Network** — the systems the integration calls reachable from the environment, through a private link for a system inside the company network.

### Deploy it

1. In **Runtime Manager**, go to **Integrations**, choose **Create Integration**, set **Source mode** to **Git** and choose the repository, then a branch in development or a release in test and production.
2. Turn **Expose HTTP Endpoint** off — this integration answers no HTTP call except its health checks — then create.
3. Choose **Bind to environment**.
4. Under **Add Capability**, **Configuration**, add a property file holding the values of the table below for this environment.
5. Under **Add Capability**, **Volumes**, mount the volume at `feed.input.dir`.
6. In **Overview**, open the **Scaling** tab and set the replicas — one, because the directory is read by one instance.
7. Choose **Apply changes**. The environment builds the image from the repository and starts the integration.

A property changed later is applied when the integration restarts; with **Hot Reload** on, a change of the property file restarts it.

### Properties

The values in `application.properties` are defaults for running the project locally. In an environment, each is overridden by the property file of the integration, so write there only what differs.

| property | default | definition | explanation | how to change it |
|---|---|---|---|---|
| `feed.input.dir` | `/deployments/data/feeds` | Directory the catalogues are read from. | Mount a volume there; files done move to `.done/<date>/`, files stopped to `.failed/`. | Property file of the integration, one per environment |
| `feed.poll-delay` | `10000` | Milliseconds between two reads of the directory. | — | Property file of the integration; the default suits most cases |
| `feed.read-lock-min-age` | `30s` | How long a file must stay unchanged before it is read. | Longer than the pauses of the slowest upload, so that a file is never read while it is still written. | Property file of the integration; the default suits most cases |
| `kafka.brokers` | `localhost:9092` | Kafka bootstrap servers. | Comma-separated `host:port`. A secured cluster also needs `camel.component.kafka.security-protocol`, `sasl-mechanism` and `sasl-jaas-config` in the same property file, the JAAS configuration from a stored configuration. | Property file of the integration, one per environment |
| `kafka.topic` | `catalog.products` | Topic of the product events. | Keyed by `SUPPLIER_PID`; a compacted topic keeps the last version of each product. | Property file of the integration, one per environment |
| `kafka.error-topic` | `catalog.products.rejected` | Topic of the products that could not be read or mapped. | The product XML, with its file, position and reason in headers. | Property file of the integration, one per environment |
| `kafka.linger-ms` | `0` | Milliseconds the producer waits to batch a record with others. | Keep 0, because products are sent one by one and each waits for its acknowledgement; 5, the default of the Kafka 4 client, made the feed four times slower. | Property file of the integration; the default suits most cases |
| `kafka.max-block-ms` | `30000` | Milliseconds a publication waits for Kafka metadata. | — | Property file of the integration; the default suits most cases |
| `kafka.request-timeout-ms` | `15000` | Milliseconds a request waits for the broker. | — | Property file of the integration; the default suits most cases |
| `kafka.delivery-timeout-ms` | `60000` | Milliseconds a record may take to be delivered, retries included. | — | Property file of the integration; the default suits most cases |
| `kafka.max-redeliveries` | `5` | Retries of a publication when Kafka is unreachable. | After them, the file stops and moves to `.failed/`. | Property file of the integration; the default suits most cases |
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

The template turns a large XML file into a stream of events, whatever its size,
without stopping on the few entries that are wrong.

### Supplier catalogues for an industrial distributor (wholesale, MRO)

A distributor of industrial supplies receives the catalogues of 300 suppliers in
BMEcat, from a few thousand to two million articles each, and feeds its product
information management and its webshop.

| Role | System | Hosting | Protocol |
|---|---|---|---|
| Sender | Suppliers' catalogue exports | Partners | SFTP or upload portal, BMEcat 2005 XML |
| Target | Kafka `catalog.products`, read by the PIM and the search index | Company cluster | Kafka |

- **Adapt** — the mapping to the PIM's product model; one directory per
  supplier, its id in the key.
- **Why this template** — a 2 GB catalogue is read with the memory of a small
  container; one article with a missing price does not block the catalogue.

### Product feeds for marketplaces (retail)

A retailer receives the feeds of the brands it resells, in XML, every night, and
publishes the changes to its marketplace connectors.

| Role | System | Hosting | Protocol |
|---|---|---|---|
| Sender | Brands' product feeds | SaaS PIMs of the brands | HTTPS download to the volume, XML |
| Target | Kafka, read by the marketplace connectors | Cloud | Kafka |

- **Adapt** — `xtokenize` on the feed's item element and its namespace; a
  compacted topic so that the last version of each product is kept.

### Regulatory data exports (pharmaceuticals, chemicals)

Reference data (medicinal products, safety data sheets) is published by
authorities as large XML exports, updated weekly.

| Role | System | Hosting | Protocol |
|---|---|---|---|
| Sender | Regulatory database export | Public authority | HTTPS download, XML |
| Target | Kafka, read by the product compliance system | On-premise cluster | Kafka |

- **Adapt** — the element to split on; a rejected entry reviewed by compliance
  rather than dropped.

### When it does not fit

- For a CSV file, see [`csv-to-database`](/projects/templates/csv-to-database), or [`partner-files-s3`](/projects/templates/partner-files-s3) for files in a bucket.
- If the XML must be checked as a whole before anything is published, validate the
  file with `validator` first, which reads it whole.
