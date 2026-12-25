---
title: "LDAP Directory Lookup API"
sidebar_label: "LDAP Directory Lookup API"
description: "Read-only REST API over an LDAP directory, giving a person with manager and groups, LDAP filter injection refused, 503 when the directory is down."
keywords: ["apache camel", "camel yaml dsl", "integration template", "ldap", "directory", "api", "identity"]
---

REST API over an LDAP directory that returns a person with manager and groups, refuses filter injection and answers 503 when the directory is down.

Template `directory-lookup-api` of the [RMIA Template Reference](/projects/template-catalog), category **Identity and directory**. To start a repository from it, see [Create from a template](/projects/tasks/create-from-a-template).

## How it works

Applications need to know who someone is, which means name, e-mail, title, manager and groups.
The directory knows, but speaking LDAP, holding a bind account and parsing
attributes is not what each application should do. The API answers one
question — `GET /api/people/{uid}` — in JSON, with a read-only account, and
refuses any uid that could change the meaning of the LDAP filter.

`GET /api/people/{uid}` → uid checked → `ldap` search of the person → search of
the manager → search of the groups listing the person (`member=<dn>`) → JSONata
`mapping/person.jsonata` → 200.

### Files

Under `src/main/resources`, one file per route, error handling configuration and REST contract, all loaded by `camel.main.routes-include-pattern = classpath:routes/*.camel.yaml`.

| file | what it holds |
|---|---|
| `routes/beans.camel.yaml` | beans: `ldapEnvironment` |
| `routes/configuration-directory-unavailable.camel.yaml` | error handling `directory-unavailable`: A directory that cannot be reached, or refuses the service account, is answered 503; the caller tries again later and the reason is logged for the ... |
| `routes/people-api.camel.yaml` | REST contract: GET /api/people/\{uid\} |
| `routes/route-get-person.camel.yaml` | route `get-person`: Finds a person in the directory by uid, with the manager and the groups, and answers in the API's own JSON; the uid is checked before it is written... |
| `routes/route-search-results-to-json.camel.yaml` | route `search-results-to-json`: Turns the LDAP search results into a JSON array, one object per entry with its DN and attributes, a list for multi-valued ones; the uid of a manage... |
| `mapping/person.jsonata` | JSONata mapping |
| `application.properties` | configuration, every value overridable per environment |

### Answers

```json
{"uid":"ada.lovelace","displayName":"Ada Lovelace","firstName":"Ada","lastName":"Lovelace",
 "email":"ada.lovelace@firefly.example","title":"Integration Engineer","department":"OPS","employeeNumber":"E-1042",
 "manager":{"uid":"claire.martin","displayName":"Claire Martin","email":"claire.martin@firefly.example","title":"Head of Operations"},
 "groups":["integration-team","vpn-users"]}
```

| the request | the caller gets |
|---|---|
| a known uid | 200, as above |
| an unknown uid | 404 `person.not_found` |
| a uid with characters outside `a-z 0-9 . _ -` (`x)(uid=*`) | 400 `uid.invalid`; the directory is not called |
| the directory down, slow past `ldap.read-timeout`, or refusing the service account | 503 with `Retry-After: 30`; the reason is logged |

The tests against OpenLDAP covered a person with a manager and two groups, a manager, an
unknown uid, an injection attempt, the directory paused, and a wrong service
password.

### Things worth knowing

- The groups are found by searching `groupOfNames` entries that list the person,
  which works on any directory; `memberOf` needs an overlay that not every
  directory has.
- The search results are `javax.naming` objects, which a short Groovy script in
  `route-search-results-to-json` turns into JSON, one list per
  multi-valued attribute.
- In that script, a Groovy `Matcher` used as a condition already moves to its
  first match, so calling `find()` after it looks for a second one and finds none.
  The test is written `matcher != null && matcher.find()`.
- The JNDI connection pool is on (`com.sun.jndi.ldap.connect.pool`).

### Deploying on RMIA Platform

See [How to use](#how-to-use). Publish the API on a gateway in API Manager, behind
an authentication policy, because the directory holds personal data.

## How to use

Every RMIA template is used the same way. A repository is created from it, adapted, then deployed as an integration whose settings — properties, secrets, storage, replicas — are given per environment. Only the values differ, listed below.

### Create the project

1. In **Integration Fabric**, go to **Integrations**, create a repository and choose **Create routes from template**.
2. In **Template Selection**, search for *LDAP Directory Lookup API*, or filter on the **RMIA** source, and select it. **What's included** lists what it brings.
3. In **Repo Configuration**, name the repository after what it will do in your company — `people-directory-api`, not `directory-lookup-api` — then create. The Web IDE opens on it.
4. Adapt the routes to your systems if needed. The files and their roles are listed on the [Home](#how-it-works) page. Commit.

The repository is a copy, so later changes to the template do not reach it.

### Before the first deployment

- **Secrets** — a stored configuration in Secret Manager holding `LDAP_BIND_PASSWORD`, available in the environment.
- **Directory** — a read-only service account; for LDAPS, the directory certificate trusted by the runtime.
- **Network** — the systems the integration calls reachable from the environment, through a private link for a system inside the company network.

### Deploy it

1. In **Runtime Manager**, go to **Integrations**, choose **Create Integration**, set **Source mode** to **Git** and choose the repository, then a branch in development or a release in test and production.
2. Keep **Expose HTTP Endpoint** on, then create.
3. Choose **Bind to environment**.
4. Under **Add Capability**, **Configuration**, add a property file holding the values of the table below for this environment.
5. Under **Add Capability**, **Environment**, add one line per secret, read from the stored configuration — `LDAP_BIND_PASSWORD=secret:<configuration>/<key>`.
6. In **Overview**, open the **Scaling** tab and set the replicas — two or more.
7. Choose **Apply changes**. The environment builds the image from the repository and starts the integration.
8. To call it from outside the environment, publish it on a gateway in **API Manager**.

A property changed later is applied when the integration restarts; with **Hot Reload** on, a change of the property file restarts it.

### Properties

The values in `application.properties` are defaults for running the project locally. In an environment, each is overridden by the property file of the integration, so write there only what differs.

| property | default | definition | explanation | how to change it |
|---|---|---|---|---|
| `ldap.url` | `ldaps://ldap.example.internal:636` | Address of the directory. | `ldaps://host:636` in production; the certificate of the directory must be trusted by the runtime. | Property file of the integration, one per environment |
| `ldap.bind-dn` | `cn=directory-reader,ou=services,dc=firefly,dc=example` | Service account the integration reads the directory with. | An account allowed to read people and groups, nothing else. | Property file of the integration, one per environment |
| `ldap.bind-password` | `${LDAP_BIND_PASSWORD:}` | Password of the service account. | Read from the environment, never written in the file. | Stored configuration in Secret Manager, given to the integration as the environment variable `LDAP_BIND_PASSWORD` |
| `ldap.people-base` | `ou=people,dc=firefly,dc=example` | Branch of the people entries. | Searched one level down. | Property file of the integration, one per environment |
| `ldap.groups-base` | `ou=groups,dc=firefly,dc=example` | Branch of the groups. | Searched with its sub-branches for `groupOfNames` entries that list the person. | Property file of the integration, one per environment |
| `ldap.connect-timeout` | `3000` | Milliseconds to open the connection. | — | Property file of the integration; the default suits most cases |
| `ldap.read-timeout` | `5000` | Milliseconds to wait for an answer. | Past it, the API answers 503. | Property file of the integration; the default suits most cases |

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

The template gives applications one simple, safe way to ask the directory who
someone is.

### Approval workflows that need the manager (any company)

Purchase requests, holiday requests and access requests go to the requester's
manager. The workflow tool runs in the cloud; the directory is on premise.

| Role | System | Hosting | Protocol |
|---|---|---|---|
| Caller | Workflow or ITSM tool | SaaS | HTTPS, JSON, through the gateway |
| Directory | OpenLDAP or Active Directory | On-premise, reached through a private link | LDAPS |

- **Adapt** — the attributes to the directory schema (`sAMAccountName` and
  `memberOf` on Active Directory); the gateway policy that authenticates the
  workflow tool.
- **Why this template** — the directory is never exposed; a filter cannot be
  injected through the request.

### Profile data for an intranet or a mobile app (any company)

The intranet shows names, titles, phones and teams; the mobile app shows the
employee's own profile.

| Role | System | Hosting | Protocol |
|---|---|---|---|
| Caller | Intranet, mobile app back end | Cloud | HTTPS, JSON |
| Directory | Company directory | On-premise | LDAPS |

- **Adapt** — a cache at the gateway for repeated lookups; the fields returned
  limited to what the app shows.

### Access reviews (regulated industries)

Auditors review who belongs to which group, every quarter.

| Role | System | Hosting | Protocol |
|---|---|---|---|
| Caller | Access review tool | SaaS | HTTPS, JSON |
| Directory | Directory with the groups that grant access | On-premise | LDAPS |

- **Adapt** — a second route that lists a group's members, on the same model.

### When it does not fit

- To change the directory instead of reading it, see [`hr-to-ldap-provisioning`](/projects/templates/hr-to-ldap-provisioning).
- If the directory is a cloud identity provider (Entra ID, Okta), use its REST API,
  as [`rest-to-https`](/projects/templates/rest-to-https) does.
