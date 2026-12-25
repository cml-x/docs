---
title: "AS2 Inbound EDI Messages to Kafka"
sidebar_label: "AS2 Inbound EDI Messages to Kafka"
description: "AS2 server for trading partners, with EDIFACT decrypted and signature checked, signed MDN once on Kafka, one topic per message type, duplicates dropped."
keywords: ["apache camel", "camel yaml dsl", "integration template", "as2", "edi", "edifact", "b2b", "mdn", "kafka"]
---

AS2 inbound EDIFACT to Kafka with decryption, signature check, signed MDN and one topic per message type.

Template `as2-inbound-edi-to-kafka` of the [RMIA Template Reference](/projects/template-catalog), category **B2B and EDI**. To start a repository from it, see [Create from a template](/projects/tasks/create-from-a-template).

## How it works

Retailers, carriers and suppliers exchange EDI over AS2. Each message is signed
and encrypted, and the receiver proves it received it with a signed receipt, the
MDN. The integration is the AS2 server of the company. It decrypts what the
partners send, refuses what does not carry the partner's signature, reads the
EDIFACT envelope, and publishes the interchange to the topic of its message type.
The positive MDN only leaves once the interchange is on Kafka.

`as2:server/listen` (decryption with our key, signature checked against the
partner certificate, signed MDN) → JSONata `mapping/edifact-envelope.jsonata`
(UNB sender, recipient, control reference; UNH message type) → idempotent
consumer on *sender:control reference* → `kafka:edi.<type>`.

### Files

Under `src/main/resources`, one file per route, error handling configuration and REST contract, all loaded by `camel.main.routes-include-pattern = classpath:routes/*.camel.yaml`.

| file | what it holds |
|---|---|
| `routes/beans.camel.yaml` | beans: `receivedInterchanges`, `as2PrivateKey`, `as2CertificateChain`, `partnerCertificateChain` |
| `routes/configuration-interchange-failures.camel.yaml` | error handling `interchange-failures`: Kafka unreachable is retried, then the interchange is forgotten as received and the failure goes back to the AS2 server, so that the partner does n... |
| `routes/route-publish-interchange.camel.yaml` | route `publish-interchange`: Reads the EDIFACT envelope of the interchange, drops one received already, and publishes it to the topic of its message type, keyed by sender and i... |
| `routes/route-receive-as2-message.camel.yaml` | route `receive-as2-message`: Receives the AS2 messages of the trading partners, decrypted and checked against the partner's signature by the AS2 server, which answers with a si... |
| `mapping/edifact-envelope.jsonata` | JSONata mapping |
| `application.properties` | configuration, every value overridable per environment |

### What the partner gets

| the message | MDN | the integration |
|---|---|---|
| signed and encrypted, a known type (ORDERS, DESADV…) | `processed`, signed | published to `edi.<type>`, key `<sender>:<control reference>` |
| the same interchange again (same sender, same control reference) | `processed` | not published again |
| an EDIFACT type not in `edi.message-types` (PRICAT…) | `processed` | published to the unrouted topic |
| not EDIFACT (no UNB, no UNH) | `processed` | sent as received to the unreadable topic |
| signed with a key that is not the partner's | `processed/error: authentication-failed` | nothing published |
| Kafka cannot take it | none, HTTP 500 | the partner AS2 software sends again; published on the next attempt |

The MDN says the message was received intact, not that its content is
accepted. Business refusals travel back as EDIFACT CONTRL or APERAK messages,
produced by the systems that read the topics.

Tested against OpenAS2 4.5.0 as the partner, signing SHA-256 and encrypting
AES-128, with an ORDERS, a DESADV, the ORDERS again, a PRICAT, a text file, a message
signed with another key; then Kafka paused — HTTP 500, OpenAS2 put the message
in its resend queue, resent it once Kafka was back, and it was published and
acknowledged.

### Keys and certificates

The keystore holds our key with its certificate (`as2.key-alias`) and the
partner certificate (`as2.partner-alias`). The AS2 component takes them as
Java objects; `routes/beans.camel.yaml` reads them from the keystore with short
Groovy scripts. Certificates expire, so plan the renewal with each partner, who
must receive the new certificate before it is used.

### Things worth knowing

- The AS2 server opens a listener of its own, on `as2.server-port`, apart from
  the runtime port 8080, and the partners must reach that port.
- The partner software decides how often it resends after a failure; OpenAS2
  resends from its resend queue, `resend_max_retries` times.
- The memory of received interchanges is kept in memory, 10,000 entries. A
  restart forgets it, and consumers should use the key too.
- The interchange is published as the partner sent it. Reading the segments is
  for the consumers, with their EDI tooling.

### Deploying on RMIA Platform

See [How to use](#how-to-use).

## How to use

Every RMIA template is used the same way. A repository is created from it, adapted, then deployed as an integration whose settings — properties, secrets, storage, replicas — are given per environment. Only the values differ, listed below.

### Create the project

1. In **Integration Fabric**, go to **Integrations**, create a repository and choose **Create routes from template**.
2. In **Template Selection**, search for *AS2 Inbound EDI Messages to Kafka*, or filter on the **RMIA** source, and select it. **What's included** lists what it brings.
3. In **Repo Configuration**, name the repository after what it will do in your company — `partner-edi-inbound`, not `as2-inbound-edi-to-kafka` — then create. The Web IDE opens on it.
4. Adapt the routes to your systems if needed. The files and their roles are listed on the [Home](#how-it-works) page. Commit.

The repository is a copy, so later changes to the template do not reach it.

### Before the first deployment

- **Secrets** — a stored configuration in Secret Manager holding `AS2_KEYSTORE_PASSWORD`, available in the environment.
- **File** — the AS2 keystore at `as2.keystore`, as a stored configuration mounted in the integration.
- **Partner** — the partnership agreed, which means our AS2 id and URL given to the partner, its AS2 id, its certificate imported in the keystore and ours sent to it.
- **Exposure** — the AS2 server listens on `as2.server-port`, apart from the runtime port 8080. The partners must reach that port, which is a point to settle when the integration is exposed.
- **Kafka topics** — one per message type, `<kafka.topic-prefix>.<type>`, and the unrouted and unreadable topics.
- **Network** — the systems the integration calls reachable from the environment, through a private link for a system inside the company network.

### Deploy it

1. In **Runtime Manager**, go to **Integrations**, choose **Create Integration**, set **Source mode** to **Git** and choose the repository, then a branch in development or a release in test and production.
2. Turn **Expose HTTP Endpoint** off — this integration answers no HTTP call except its health checks — then create.
3. Choose **Bind to environment**.
4. Under **Add Capability**, **Configuration**, add a property file holding the values of the table below for this environment.
5. Under **Add Capability**, **Environment**, add one line per secret, read from the stored configuration — `AS2_KEYSTORE_PASSWORD=secret:<configuration>/<key>`.
6. Under **Add Capability**, **Volumes**, mount the stored configuration that holds the AS2 keystore at `as2.keystore`.
7. In **Overview**, open the **Scaling** tab and set the replicas — one per AS2 URL; with more, a duplicate sent to two replicas at once may be published twice.
8. Choose **Apply changes**. The environment builds the image from the repository and starts the integration.

A property changed later is applied when the integration restarts; with **Hot Reload** on, a change of the property file restarts it.

### Properties

The values in `application.properties` are defaults for running the project locally. In an environment, each is overridden by the property file of the integration, so write there only what differs.

| property | default | definition | explanation | how to change it |
|---|---|---|---|---|
| `as2.server-port` | `8090` | Port the AS2 server listens on. | A listener of its own, apart from the runtime port 8080. It has to be exposed for the partners to reach it. | Property file of the integration, one per environment |
| `as2.request-uri` | `/as2` | Path the partners post their messages to. | Part of the AS2 URL given to each partner. | Property file of the integration, one per environment |
| `as2.server-fqdn` | `as2.camelx.example` | Host name written in the message ids of the MDNs. | The public name of the AS2 endpoint. | Property file of the integration, one per environment |
| `as2.keystore` | `/deployments/as2/as2.p12` | PKCS12 file holding our AS2 key and the partner certificate. | Mount it from a stored configuration; aliases `as2.key-alias` (our key and certificate) and `as2.partner-alias` (the partner certificate). | Property file of the integration, one per environment |
| `as2.keystore-password` | `${AS2_KEYSTORE_PASSWORD:}` | Password of the keystore and of our key. | Read from the environment, never written in the file. | Stored configuration in Secret Manager, given to the integration as the environment variable `AS2_KEYSTORE_PASSWORD` |
| `as2.key-alias` | `camelx` | Alias of our key and certificate in the keystore. | Our certificate is the one sent to the partner, who checks our signatures and encrypts for us with it. | Property file of the integration, one per environment |
| `as2.partner-alias` | `partnera` | Alias of the partner certificate in the keystore. | Used to check the partner signature, and to encrypt for the partner. | Property file of the integration, one per environment |
| `edi.message-types` | `ORDERS,DESADV,INVOIC,ORDRSP` | EDIFACT message types published, comma-separated. | Each goes to `<prefix>.<type in lower case>`; any other type goes to the unrouted topic, still acknowledged. | Property file of the integration, one per environment |
| `kafka.brokers` | `localhost:9092` | Kafka bootstrap servers. | Comma-separated `host:port`. A secured cluster also needs `camel.component.kafka.security-protocol`, `sasl-mechanism` and `sasl-jaas-config` in the same property file, the JAAS configuration from a stored configuration. | Property file of the integration, one per environment |
| `kafka.topic-prefix` | `edi` | First part of the topic names. | Topics are `<prefix>.orders`, `<prefix>.desadv`…; create them before the first deployment. | Property file of the integration, one per environment |
| `kafka.topic.unrouted` | `edi.unrouted` | Topic of the interchanges of no known type. | — | Property file of the integration, one per environment |
| `kafka.topic.unreadable` | `edi.unreadable` | Topic of what could not be read as EDIFACT. | As received, with `x-rejection-reason`. | Property file of the integration, one per environment |
| `kafka.max-block-ms` | `10000` | Milliseconds a publication waits for Kafka metadata. | Keep the retries within the read timeout of the partner AS2 software. | Property file of the integration; the default suits most cases |
| `kafka.request-timeout-ms` | `10000` | Milliseconds a request waits for the broker. | — | Property file of the integration; the default suits most cases |
| `kafka.delivery-timeout-ms` | `20000` | Milliseconds a record may take to be delivered. | — | Property file of the integration; the default suits most cases |
| `kafka.max-redeliveries` | `2` | Retries of a publication when Kafka is unreachable. | After them, the partner gets HTTP 500 and no MDN, and sends again later. | Property file of the integration; the default suits most cases |
| `kafka.redelivery-delay` | `2000` | Milliseconds between two retries. | — | Property file of the integration; the default suits most cases |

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

The template is the AS2 front door of the company. What partners send over AS2
arrives on Kafka, for every system that needs it.

### Purchase orders from retailers (consumer goods, food industry)

Large retailers send their orders as EDIFACT ORDERS over AS2, and expect a signed
MDN within seconds; their GS1 EDI guidelines fix the message versions.

| Role | System | Hosting | Protocol |
|---|---|---|---|
| Sender | Retailer EDI platform | Partner, often legacy | AS2 over HTTPS, EDIFACT D96A EANCOM |
| Target | Kafka `edi.orders`, read by order management | Company cluster | Kafka |

- **Adapt** — one keystore entry per retailer certificate, one integration per
  retailer or per AS2 URL; `edi.message-types` to the messages agreed.
- **Why this template** — the MDN is positive only once the order is on Kafka;
  an order sent twice is not booked twice.

### Advance shipping notices from carriers and 3PLs (logistics)

Carriers and logistics providers announce shipments with DESADV, before the
trucks arrive at the warehouse.

| Role | System | Hosting | Protocol |
|---|---|---|---|
| Sender | Carrier or 3PL EDI | Partner | AS2, EDIFACT DESADV |
| Target | Kafka `edi.desadv`, read by the warehouse management | Cloud | Kafka |

- **Adapt** — the topic prefix per business; the unrouted topic watched for
  types the partner starts sending without notice.

### Replacing a VAN or an ageing EDI gateway (any company trading over EDI)

The company pays a value-added network or runs an old EDI gateway; it wants to
receive AS2 directly and feed modern systems.

| Role | System | Hosting | Protocol |
|---|---|---|---|
| Sender | Existing partners, moved one by one | Partners | AS2 |
| Target | Kafka, read by the EDI translator and the new applications | Company cluster | Kafka |

- **Adapt** — partners migrated one at a time, so that each gets the new URL and
  certificate while the others stay on the old channel.

### When it does not fit

- For a partner that sends over SFTP, see [`sftp-to-sftp`](/projects/templates/sftp-to-sftp). For one that sends over a web API, see [`canonical-order-hub`](/projects/templates/canonical-order-hub).
- When the content must be translated into business documents, consume the topic
  with an EDI translator, because the template keeps the interchange as received.
