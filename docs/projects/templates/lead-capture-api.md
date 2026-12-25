---
title: "CRM Lead Capture API"
sidebar_label: "CRM Lead Capture API"
description: "CRM lead capture API with schema validation, consent required, normalisation, deduplication against CRM contacts, retries then 503 with Retry-After."
keywords: ["apache camel", "camel yaml dsl", "integration template", "crm", "api", "leads", "gdpr", "retry"]
---

Lead capture API to the CRM with validation, consent, deduplication and rate-limited retries.

Template `lead-capture-api` of the [RMIA Template Reference](/projects/template-catalog), category **CRM**. To start a repository from it, see [Create from a template](/projects/tasks/create-from-a-template).

## How it works

The landing page, the webinar platform or the trade-show app sends a lead. Before
it reaches the CRM, the lead is checked, refused when the person did not consent,
normalised, and matched against the contacts the CRM already has, so that sales
does not get a second record for a known person. A CRM that throttles or fails
is retried; a lead that still cannot be taken is never dropped silently, since the
caller is told to send it again.

### Files

Under `src/main/resources`, one file per route, error handling configuration and REST contract, all loaded by `camel.main.routes-include-pattern = classpath:routes/*.camel.yaml`.

| file | what it holds |
|---|---|
| `routes/configuration-crm-unavailable.camel.yaml` | error handling `crm-unavailable`: A CRM that limits the rate or fails is asked again with an exponential back-off; when it still cannot take the lead, the caller is told to come bac... |
| `routes/configuration-failures-go-to-the-caller.camel.yaml` | error handling `failures-go-to-the-caller`: The CRM calls handle none of their errors, so that the lead route retries each call as a whole. |
| `routes/leads-api.camel.yaml` | REST contract: POST /api/leads |
| `routes/route-capture-lead.camel.yaml` | route `capture-lead`: Validates the form, refuses a lead without consent, and either points to the contact the CRM already knows or creates the lead. |
| `routes/route-create-lead.camel.yaml` | route `create-lead`: Records the lead in the CRM. |
| `routes/route-crm-call.camel.yaml` | route `crm-call`: One POST to the CRM API. |
| `routes/route-find-contact.camel.yaml` | route `find-contact`: Asks the CRM whether a contact already has this e-mail address. |
| `mapping/lead.jsonata` | JSONata mapping |
| `schema/lead.schema.json` | JSON Schema the input is validated against |
| `application.properties` | configuration, every value overridable per environment |

### Error handling

| what happens | the caller gets |
|---|---|
| the form does not follow the schema | 400, every error in `detail` |
| consent is false | 422; the CRM is not called |
| e-mail already known in the CRM | 200 `known`, the contact id; no lead created |
| CRM answers 429 or 503 once | the HTTP client retries once by itself, honouring `Retry-After`; then 201 |
| CRM keeps failing | retried `crm.max-redeliveries` times with a doubling delay, then 503 with `Retry-After: 60`, logged `lead.not_taken` |
| CRM refuses the lead (other 4xx) | 502 `crm.refused`, logged with the CRM's answer |

#### Two retry layers

Apache HttpClient 5, under `camel-http`, already retries a 429 or a 503 once,
honouring the `Retry-After` the CRM sends. Camel's retries come on top, with
their own back-off, for failures that last longer.

#### Why the CRM calls are outside the try block

Camel turns a route's error handler off inside `doTry`. The validation is in a
`doTry` to answer 400; the CRM calls come after it, so that the retries and the
503 of `crm-unavailable` apply to them. Put inside the `doTry`, a failing CRM
gave an empty 503 and no retry in the tests.

### Configuration

| property | default | what it is |
|---|---|---|
| `crm.url` | `https://api.crm.example/crm/v1` | base URL of the CRM API |
| `crm.token` | `${CRM_TOKEN}` | bearer token |
| `crm.max-redeliveries` | `3` | Camel retries of a CRM call |
| `crm.redelivery-delay` | `1000` | first retry delay, doubled each time |

The JSON Schema checks the e-mail with a pattern rather than the `email` format,
because the format checks the domain against the list of known top-level domains, and
refuses a new one or a test domain such as `.example`.

### Deploying on RMIA Platform

Create the integration from this template, keep the CRM token in Secret Manager
as `CRM_TOKEN`, and publish the API on a gateway in API Manager, with a rate
limit policy, because a public form is a target for bots.

## How to use

Every RMIA template is used the same way. A repository is created from it, adapted, then deployed as an integration whose settings — properties, secrets, storage, replicas — are given per environment. Only the values differ, listed below.

### Create the project

1. In **Integration Fabric**, go to **Integrations**, create a repository and choose **Create routes from template**.
2. In **Template Selection**, search for *CRM Lead Capture API*, or filter on the **RMIA** source, and select it. **What's included** lists what it brings.
3. In **Repo Configuration**, name the repository after what it will do in your company — `website-leads-api`, not `lead-capture-api` — then create. The Web IDE opens on it.
4. Adapt the routes to your systems if needed. The files and their roles are listed on the [Home](#how-it-works) page. Commit.

The repository is a copy, so later changes to the template do not reach it.

### Before the first deployment

- **Secrets** — a stored configuration in Secret Manager holding `CRM_TOKEN`, available in the environment.
- **Network** — the systems the integration calls reachable from the environment, through a private link for a system inside the company network.

### Deploy it

1. In **Runtime Manager**, go to **Integrations**, choose **Create Integration**, set **Source mode** to **Git** and choose the repository, then a branch in development or a release in test and production.
2. Keep **Expose HTTP Endpoint** on, then create.
3. Choose **Bind to environment**.
4. Under **Add Capability**, **Configuration**, add a property file holding the values of the table below for this environment.
5. Under **Add Capability**, **Environment**, add one line per secret, read from the stored configuration — `CRM_TOKEN=secret:<configuration>/<key>`.
6. In **Overview**, open the **Scaling** tab and set the replicas — two or more.
7. Choose **Apply changes**. The environment builds the image from the repository and starts the integration.
8. To call it from outside the environment, publish it on a gateway in **API Manager**.

A property changed later is applied when the integration restarts; with **Hot Reload** on, a change of the property file restarts it.

### Properties

The values in `application.properties` are defaults for running the project locally. In an environment, each is overridden by the property file of the integration, so write there only what differs.

| property | default | definition | explanation | how to change it |
|---|---|---|---|---|
| `crm.url` | `https://api.crm.example/crm/v1` | Base address of the CRM API. | The routes add the paths of the API (`/contacts`, `/leads`, `/deals`) to it. | Property file of the integration, one per environment |
| `crm.token` | `${CRM_TOKEN:}` | Bearer token of the CRM API. | Sent as `Authorization: Bearer`. A CRM that issues OAuth tokens needs a token refreshed outside the integration, or a call to its token endpoint added before each call. | Stored configuration in Secret Manager, given to the integration as the environment variable `CRM_TOKEN` |
| `crm.max-redeliveries` | `3` | Retries of a CRM call that failed for now (429, 5xx, network). | After them, the form gets 503 with `Retry-After: 60`. | Property file of the integration; the default suits most cases |
| `crm.redelivery-delay` | `1000` | Milliseconds before the first retry, doubled each time. | The form waits during the retries, so keep the total under its timeout. | Property file of the integration; the default suits most cases |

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

The template stands between the places leads come from and the CRM. It checks them, refuses those without consent, and keeps sales from getting duplicates of people they already know.

### Website and landing page forms (B2B software)

Marketing runs a website and campaign landing pages. Every form posts to one API; leads must land in the CRM within seconds, without duplicating existing contacts.

| Role | System | Hosting | Protocol |
|---|---|---|---|
| Caller | Website, landing page builder | SaaS | HTTPS, JSON |
| CRM | Salesforce, HubSpot or Dynamics 365 | SaaS | HTTPS, REST, OAuth 2 bearer token |

- **Adapt** — the paths of the CRM API, the mapping to the CRM's lead fields, the consent field to the one the forms send.
- **Why this template** — a CRM API limit reached during a campaign is retried; when the CRM stays unavailable the form gets 503 and sends again.

### Trade show badge scans (industrial equipment)

Sales staff scan visitors' badges with an app at trade shows. Thousands of scans arrive in a day, many of existing customers.

| Role | System | Hosting | Protocol |
|---|---|---|---|
| Caller | Badge scanning app | SaaS (event organiser) | HTTPS webhook, JSON |
| CRM | CRM of the company | SaaS | HTTPS, REST |

- **Adapt** — the schema to the scan payload; the source set to the event name in the mapping.

### Leads from partners and resellers (insurance, telecom)

Brokers and resellers send prospects through a partner portal. Consent must be proven for each, and the company must know which partner sent it.

| Role | System | Hosting | Protocol |
|---|---|---|---|
| Caller | Partner portal | Cloud | HTTPS, JSON, API key per partner at the gateway |
| CRM | CRM, or an on-premise CRM such as Dynamics on-premises | SaaS or on-premise | HTTPS, REST |

- **Adapt** — the partner id from the gateway into the lead; the consent date and text kept.

### When it does not fit

- For contacts that already exist in a database and must be kept in step, see [`contacts-db-to-crm`](/projects/templates/contacts-db-to-crm).
- When the CRM must tell other systems about new leads, see [`crm-webhook-to-kafka`](/projects/templates/crm-webhook-to-kafka).
