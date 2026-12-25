---
title: "Documents to Partners over AS2"
sidebar_label: "Documents to Partners over AS2"
description: "Interchanges sent to a trading partner over AS2, signed and encrypted; the MDN disposition decides, refusals parked at once, unreachable partners retried."
keywords: ["apache camel", "camel yaml dsl", "integration template", "as2", "edi", "b2b", "mdn", "kafka"]
---

Documents sent to trading partners over AS2, signed and encrypted, with the MDN disposition checked and refusals parked.

Template `kafka-to-as2-outbound` of the [RMIA Template Reference](/projects/template-catalog), category **B2B and EDI**. To start a repository from it, see [Create from a template](/projects/tasks/create-from-a-template).

## How it works

Invoices, despatch advices and order responses must reach the partners over AS2,
the way their EDI agreement requires. The integration sends each interchange of
its topic to one partner, signed with our key and encrypted for the partner, asks
for a signed MDN, and decides from the MDN whether the delivery succeeded.

`kafka:{{kafka.topic.outbound}}` → `as2:client/send` (SIGNED_ENCRYPTED, SHA-256
with RSA, AES-128, signed MDN asked) → disposition read from the MDN → parked on
a refusal or after the retries.

### Files

Under `src/main/resources`, one file per route, error handling configuration and REST contract, all loaded by `camel.main.routes-include-pattern = classpath:routes/*.camel.yaml`.

| file | what it holds |
|---|---|
| `routes/beans.camel.yaml` | beans: `as2PrivateKey`, `as2CertificateChain`, `partnerCertificateChain` |
| `routes/configuration-failures-go-to-the-caller.camel.yaml` | error handling `failures-go-to-the-caller`: The delivery handles none of its errors, so that the consuming route decides between parking and retrying. |
| `routes/configuration-outbound-failures.camel.yaml` | error handling `outbound-failures`: A negative MDN is parked at once, since sending the same message again would get the same answer; a partner that cannot be reached, or answers with... |
| `routes/route-park-interchange.camel.yaml` | route `park-interchange`: Puts an interchange that could not be delivered on the parked topic, as it was, with the reason, for someone to look at and send again. |
| `routes/route-send-as2.camel.yaml` | route `send-as2`: One AS2 delivery, signed with our key and encrypted for the partner, asking for a signed MDN; the disposition of the MDN decides whether the delive... |
| `routes/route-send-to-partner.camel.yaml` | route `send-to-partner`: Sends each interchange of the outbound topic to the trading partner over AS2, signed and encrypted, and checks the signed MDN it answers with; a pa... |
| `application.properties` | configuration, every value overridable per environment |

### What happens

| the partner | the integration |
|---|---|
| answers MDN `processed` (or `processed/warning`) | delivered, logged with the disposition |
| answers a negative MDN (`processed/error: decryption-failed`, `authentication-failed`…) | parked at once with the disposition, since sending again would get the same answer |
| cannot be reached, times out, answers without MDN | tried again `partner.max-redeliveries` times with a doubling delay, then parked with the error |

The tests against OpenAS2 4.5.0 gave a DESADV delivered with a signed MDN `processed`;
a message encrypted for a certificate the partner has no key for, answered
`processed/Error:decryption-failed` and parked; OpenAS2 paused, four attempts,
then parked with the interchange and its key.

#### Why the Disposition line is read as written

The AS2 component parses the MDN, but OpenAS2 writes its error modifier as
`processed/Error:decryption-failed`, without a space after the colon, and the
parser then reports `processed` with no modifier, so a refused message would have
been counted as delivered. The integration reads the `Disposition:` line of the
MDN as the partner wrote it, in a few lines of Groovy, and only `processed` or
`processed/warning` count as success, as RFC 4130 says.

### Things worth knowing

- There is one integration per partner. Its URL, AS2 id, certificate and topic are
  properties; a new partner is a new deployment of the same repository.
- The MDN is synchronous here. A partner that only answers asynchronously needs
  `receiptDeliveryOption` and an MDN receiver.
- A parked interchange is replayed by putting it back on the outbound topic.

### Deploying on RMIA Platform

See [How to use](#how-to-use).

## How to use

Every RMIA template is used the same way. A repository is created from it, adapted, then deployed as an integration whose settings — properties, secrets, storage, replicas — are given per environment. Only the values differ, listed below.

### Create the project

1. In **Integration Fabric**, go to **Integrations**, create a repository and choose **Create routes from template**.
2. In **Template Selection**, search for *Documents to Partners over AS2*, or filter on the **RMIA** source, and select it. **What's included** lists what it brings.
3. In **Repo Configuration**, name the repository after what it will do in your company — `edi-to-partnera`, not `kafka-to-as2-outbound` — then create. The Web IDE opens on it.
4. Adapt the routes to your systems if needed. The files and their roles are listed on the [Home](#how-it-works) page. Commit.

The repository is a copy, so later changes to the template do not reach it.

### Before the first deployment

- **Secrets** — a stored configuration in Secret Manager holding `AS2_KEYSTORE_PASSWORD`, available in the environment.
- **Kafka topics** — the topics named by `kafka.topic.outbound`, `kafka.topic.parked`, created on the cluster.
- **File** — the AS2 keystore at `as2.keystore`, as a stored configuration mounted in the integration.
- **Partner** — the partner AS2 URL, its AS2 id and certificate, and our certificate sent to it; a test message agreed before the first real one.
- **Network** — the systems the integration calls reachable from the environment, through a private link for a system inside the company network.

### Deploy it

1. In **Runtime Manager**, go to **Integrations**, choose **Create Integration**, set **Source mode** to **Git** and choose the repository, then a branch in development or a release in test and production.
2. Turn **Expose HTTP Endpoint** off — this integration answers no HTTP call except its health checks — then create.
3. Choose **Bind to environment**.
4. Under **Add Capability**, **Configuration**, add a property file holding the values of the table below for this environment.
5. Under **Add Capability**, **Environment**, add one line per secret, read from the stored configuration — `AS2_KEYSTORE_PASSWORD=secret:<configuration>/<key>`.
6. Under **Add Capability**, **Volumes**, mount the stored configuration that holds the AS2 keystore at `as2.keystore`.
7. In **Overview**, open the **Scaling** tab and set the replicas — up to the partitions of the outbound topic.
8. Choose **Apply changes**. The environment builds the image from the repository and starts the integration.

A property changed later is applied when the integration restarts; with **Hot Reload** on, a change of the property file restarts it.

### Properties

The values in `application.properties` are defaults for running the project locally. In an environment, each is overridden by the property file of the integration, so write there only what differs.

| property | default | definition | explanation | how to change it |
|---|---|---|---|---|
| `as2.own-id` | `CAMELX_OID` | Our AS2 identifier, sent as `AS2-From`. | Agreed with the partner when the partnership is set up. | Property file of the integration, one per environment |
| `as2.own-email` | `as2@camelx.example` | Address sent as `From` and in `Disposition-Notification-To`. | — | Property file of the integration, one per environment |
| `as2.keystore` | `/deployments/as2/as2.p12` | PKCS12 file holding our AS2 key and the partner certificate. | Mount it from a stored configuration; aliases `as2.key-alias` (our key and certificate) and `as2.partner-alias` (the partner certificate). | Property file of the integration, one per environment |
| `as2.keystore-password` | `${AS2_KEYSTORE_PASSWORD:}` | Password of the keystore and of our key. | Read from the environment, never written in the file. | Stored configuration in Secret Manager, given to the integration as the environment variable `AS2_KEYSTORE_PASSWORD` |
| `as2.key-alias` | `camelx` | Alias of our key and certificate in the keystore. | Our certificate is the one sent to the partner, who checks our signatures and encrypts for us with it. | Property file of the integration, one per environment |
| `as2.partner-alias` | `partnera` | Alias of the partner certificate in the keystore. | Used to check the partner signature, and to encrypt for the partner. | Property file of the integration, one per environment |
| `partner.as2-id` | `PartnerA_OID` | AS2 identifier of the partner, sent as `AS2-To`. | — | Property file of the integration, one per environment |
| `partner.host` | `as2.partnera.example` | Host of the partner AS2 server. | — | Property file of the integration, one per environment |
| `partner.port` | `4080` | Port of the partner AS2 server. | — | Property file of the integration, one per environment |
| `partner.request-uri` | `/` | Path of the partner AS2 URL. | — | Property file of the integration, one per environment |
| `kafka.brokers` | `localhost:9092` | Kafka bootstrap servers. | Comma-separated `host:port`. A secured cluster also needs `camel.component.kafka.security-protocol`, `sasl-mechanism` and `sasl-jaas-config` in the same property file, the JAAS configuration from a stored configuration. | Property file of the integration, one per environment |
| `kafka.group-id` | `kafka-to-as2-outbound` | Consumer group. | — | Property file of the integration, one per environment |
| `kafka.topic.outbound` | `edi.outbound.partnera` | Topic of the interchanges to send to this partner. | One integration per partner, each on its own topic. | Property file of the integration, one per environment |
| `kafka.topic.parked` | `edi.outbound.partnera.parked` | Topic of the interchanges not delivered. | As they were, with `x-parking-reason` holding the disposition of a negative MDN, or the last network error. | Property file of the integration, one per environment |
| `as2.subject` | `EDI interchange from Firefly Industries` | Subject of the AS2 messages. | — | Property file of the integration, one per environment |
| `as2.content-type` | `application/EDIFACT` | Content type of the interchange. | `application/EDIFACT`, `application/EDI-X12`, `application/xml` for UBL. | Property file of the integration, one per environment |
| `partner.connect-timeout` | `10s` | Time to open the connection to the partner. | — | Property file of the integration; the default suits most cases |
| `partner.read-timeout` | `60s` | Time to wait for the synchronous MDN. | Long enough for a partner that checks the message before answering. | Property file of the integration; the default suits most cases |
| `partner.max-redeliveries` | `3` | Retries when the partner cannot be reached or answers without MDN. | After them, the interchange is parked. | Property file of the integration; the default suits most cases |
| `partner.redelivery-delay` | `5000` | Milliseconds before the first retry, doubled each time. | — | Property file of the integration; the default suits most cases |
| `partner.max-redelivery-delay` | `300000` | Longest delay between two retries. | — | Property file of the integration; the default suits most cases |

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

The template delivers what the company's systems produce to partners who require
AS2, with the proof of delivery their agreement asks for.

### Invoices to retailers (consumer goods)

Retailers require INVOIC messages over AS2, and dispute an invoice they cannot
prove they received.

| Role | System | Hosting | Protocol |
|---|---|---|---|
| Source | Kafka `edi.outbound.<retailer>`, fed by the EDI translator from the ERP invoices | Company cluster | Kafka |
| Partner | Retailer AS2 server | Partner | AS2, signed MDN |

- **Adapt** — one deployment per retailer; the parked topic watched by the EDI team.
- **Why this template** — a negative MDN is parked with its reason at once; a
  retailer whose server is down still gets the invoice, later.

### Order responses and despatch advices to customers (wholesale, manufacturing)

Customers' procurement systems expect ORDRSP and DESADV over AS2.

| Role | System | Hosting | Protocol |
|---|---|---|---|
| Source | Order management and WMS, through the EDI translator | Mixed | Kafka |
| Partner | Customer AS2 endpoint | Partner | AS2 |

- **Adapt** — `as2.content-type` to the format agreed (EDIFACT, X12, XML).

### Customs and regulatory filings (trade, pharmaceuticals)

Some authorities and their intermediaries take filings over AS2.

| Role | System | Hosting | Protocol |
|---|---|---|---|
| Source | Filing system | On-premise | Kafka |
| Partner | Authority gateway | Public | AS2, signed and encrypted |

- **Adapt** — the authority's certificate and AS2 id; longer timeouts, since
  such gateways answer slowly.

### When it does not fit

- For a partner that receives over SFTP or an API, see [`sftp-to-sftp`](/projects/templates/sftp-to-sftp) or [`kafka-to-https`](/projects/templates/kafka-to-https).
- If the partner only answers with asynchronous MDNs, an MDN receiver must be added.
