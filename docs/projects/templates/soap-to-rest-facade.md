---
title: "REST Facade over a Legacy SOAP Service"
sidebar_label: "REST Facade over a Legacy SOAP Service"
description: "REST facade over a legacy SOAP service, with envelope template, XSLT 3.0 to JSON, SOAP faults turned into HTTP statuses and a timeout."
keywords: ["apache camel", "camel yaml dsl", "integration template", "api", "soap", "xslt", "legacy", "facade"]
---

REST facade over a legacy SOAP service with an envelope template, XSLT 3.0 to JSON and SOAP faults turned into HTTP statuses.

Template `soap-to-rest-facade` of the [RMIA Template Reference](/projects/template-catalog), category **APIs**. To start a repository from it, see [Create from a template](/projects/tasks/create-from-a-template).

## How it works

A legacy service that speaks SOAP, that new applications should not have to
call. The facade exposes a small REST/JSON contract, writes the SOAP envelope,
reads the answer with XPath and XSLT, and turns every way the legacy service can
fail into an HTTP status a client can act on. There are no generated Java classes, since the
envelope is a template and the answer a stylesheet.

### Files

Under `src/main/resources`, one file per route, error handling configuration and REST contract, all loaded by `camel.main.routes-include-pattern = classpath:routes/*.camel.yaml`.

| file | what it holds |
|---|---|
| `routes/customers-api.camel.yaml` | REST contract: GET /api/legacy-customers/\{customerId\} |
| `routes/route-call-legacy-service.camel.yaml` | route `call-legacy-service`: Sends the getCustomer SOAP request and reads the answer. |
| `routes/route-get-legacy-customer.camel.yaml` | route `get-legacy-customer`: Answers a REST lookup by calling the legacy SOAP service, turning its envelope into JSON, and its SOAP faults into HTTP statuses. |
| `xslt/customer-to-json.xsl` | XSLT stylesheet |
| `application.properties` | configuration, every value overridable per environment |

### Statuses

| the legacy service | the client gets |
|---|---|
| answers the customer | 200, the JSON below |
| SOAP fault `soap:Client` (unknown customer, bad request) | 404 `customer.not_found`, with the faultstring |
| SOAP fault `soap:Server` | 502 `legacy.failed`, with the faultstring; logged `legacy.fault` |
| answers anything but an envelope | 502 |
| answers after `soap.timeout`, or not at all | 504 `legacy.unreachable` |

```json
{"customerId":"42","name":"FIREFLY INDUSTRIES SA","segment":"key-account",
 "creditLimit":{"amount":250000,"currency":"EUR"},"active":true,"customerSince":"1998-04-17"}
```

### The stylesheet

`xslt/customer-to-json.xsl` is XSLT 3.0, run by Saxon. It builds an XPath map
and writes it with `xsl:output method="json"`. Renaming a field, flattening the
legacy codes (`KEY_ACCOUNT` → `key-account`) or turning a status into a boolean
happens there, with no Java code.

### Configuration

| property | default | what it is |
|---|---|---|
| `soap.url` | `https://legacy.example.internal/ws/CustomerService` | SOAP endpoint |
| `soap.action` | `urn:example:legacy:customer:getCustomer` | SOAPAction header |
| `soap.timeout` | `5000` | ms before the call is abandoned (`responseTimeout`) |

### Things worth knowing

- XPath uses `local-name()`, so the facade does not depend on the prefixes the
  legacy service chooses.
- The id is the only value written into the envelope, and only after it is
  checked to be digits, so nothing else from the caller reaches the legacy service.
- The fault text is written as a JSON string through Jackson, so that quotes in a
  legacy message cannot break the answer.

### Deploying on RMIA Platform

Create the integration from this template, set `soap.url` for each environment
(an endpoint inside the network is reached through a private link), and publish
the API on a gateway in API Manager.

## How to use

Every RMIA template is used the same way. A repository is created from it, adapted, then deployed as an integration whose settings — properties, secrets, storage, replicas — are given per environment. Only the values differ, listed below.

### Create the project

1. In **Integration Fabric**, go to **Integrations**, create a repository and choose **Create routes from template**.
2. In **Template Selection**, search for *REST Facade over a Legacy SOAP Service*, or filter on the **RMIA** source, and select it. **What's included** lists what it brings.
3. In **Repo Configuration**, name the repository after what it will do in your company — `policy-holder-api`, not `soap-to-rest-facade` — then create. The Web IDE opens on it.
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
| `soap.url` | `https://legacy.example.internal/ws/CustomerService` | Address of the SOAP endpoint. | An endpoint inside the company network is reached through a private link. | Property file of the integration, one per environment |
| `soap.action` | `urn:example:legacy:customer:getCustomer` | Value of the `SOAPAction` header. | Given by the WSDL of the service, in the `soapAction` of the operation. | Property file of the integration, one per environment |
| `soap.timeout` | `5000` | Milliseconds before the call is abandoned and 504 answered. | Keep it under the timeout of the API callers. | Property file of the integration; the default suits most cases |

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

The template lets new applications use a legacy service without learning SOAP, and keeps that service's faults from reaching them as XML.

### Policy holder lookup over a mainframe service (insurance)

The policy administration system runs on a mainframe; its services are exposed as SOAP web services by an ESB. The new customer portal and the claims app need policy holder data in JSON.

| Role | System | Hosting | Protocol |
|---|---|---|---|
| Caller | Customer portal, claims app | Cloud | HTTPS, JSON |
| Legacy | Mainframe service through the ESB | On-premise, legacy | SOAP 1.1 over HTTPS, WS-Security username token |

- **Adapt** — the envelope to the WSDL operation, the security header, the XSLT to the fields the portal needs; the ESB reached through a private link.
- **Why this template** — a SOAP fault becomes 404 or 502 with a readable message; the portal team never parses XML.

### Account balance from a core banking system (banking)

The core banking system offers SOAP services designed twenty years ago. A mobile feature needs an account's balance.

| Role | System | Hosting | Protocol |
|---|---|---|---|
| Caller | Mobile back end | Cloud | HTTPS, JSON |
| Legacy | Core banking SOAP service | On-premise, legacy | SOAP over HTTPS, mutual TLS |

- **Adapt** — the client certificate as a stored configuration; `soap.timeout` short, so that the app shows an error rather than waiting.

### Tax and customs services (public sector, trade)

Administrations still publish many services in SOAP, among them VAT number checks and customs declarations status.

| Role | System | Hosting | Protocol |
|---|---|---|---|
| Caller | ERP or order flow | SaaS or on-premise | HTTPS, JSON |
| Legacy | Public administration SOAP service | Public endpoint | SOAP over HTTPS |

- **Adapt** — the envelope and the fault mapping to the service's codes; cache the answer, since the service is rate-limited.

### When it does not fit

- If the service changes data and must not lose a request, put the request on Kafka first, then call the service as [`kafka-to-https`](/projects/templates/kafka-to-https) does.
- For a service that is REST already, see [`rest-to-https`](/projects/templates/rest-to-https).
