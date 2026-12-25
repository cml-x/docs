---
title: "HR Joiners, Movers and Leavers to LDAP"
sidebar_label: "HR Joiners, Movers and Leavers to LDAP"
description: "HR joiners, movers and leavers applied to LDAP with LDIF, accounts created and changed, leavers taken out of every group and moved, never deleted."
keywords: ["apache camel", "camel yaml dsl", "integration template", "ldap", "ldif", "identity", "hr", "provisioning", "kafka"]
---

HR joiners, movers and leavers applied to LDAP as LDIF, with accounts created, changed, and moved out of groups on departure.

Template `hr-to-ldap-provisioning` of the [RMIA Template Reference](/projects/template-catalog), category **Identity and directory**. To start a repository from it, see [Create from a template](/projects/tasks/create-from-a-template).

## How it works

The HR system knows who arrives, who changes job and who leaves; the directory
decides who can log in and what they can reach. The integration turns each HR
event into the LDIF changes of the directory and applies them. A leaver is the
case that matters most. The account leaves every group before it is moved out of
the people, so that a former employee keeps no access through a group.

`kafka:hr.events` → JSONata `mapping/hr-event.jsonata` (event checked, uid from
the e-mail) → for a leaver, `ldap` search of its groups → JSONata
`mapping/to-ldif.jsonata` → `ldif` → each result checked.

### Files

Under `src/main/resources`, one file per route, error handling configuration and REST contract, all loaded by `camel.main.routes-include-pattern = classpath:routes/*.camel.yaml`.

| file | what it holds |
|---|---|
| `routes/beans.camel.yaml` | beans: `ldapConnection`, `ldapEnvironment` |
| `routes/configuration-failures-go-to-the-caller.camel.yaml` | error handling `failures-go-to-the-caller`: Applying and parking handle none of their errors, so that the consuming route decides between retrying and parking. |
| `routes/configuration-provisioning-failures.camel.yaml` | error handling `provisioning-failures`: An event the directory refuses, or that is not well formed, is parked at once with the reason; a directory that cannot be reached is tried again wi... |
| `routes/route-apply-ldif.camel.yaml` | route `apply-ldif`: Applies the LDIF changes with a connection opened and authenticated again when the directory dropped it; the ldif component answers one result per ... |
| `routes/route-park-event.camel.yaml` | route `park-event`: Puts an HR event that could not be applied on the parked topic, as it came, with the reason and the LDIF that was tried, for the identity team to l... |
| `routes/route-provision-account.camel.yaml` | route `provision-account`: Turns each joiner, mover or leaver event of the HR system into the LDIF changes of the directory and applies them; a leaver is taken out of its gro... |
| `mapping/hr-event.jsonata` | JSONata mapping |
| `mapping/to-ldif.jsonata` | JSONata mapping |
| `application.properties` | configuration, every value overridable per environment |

### What each event does

| event | LDIF |
|---|---|
| `joiner` | `add` of an `inetOrgPerson` under `ldap.people-base`, with title, department and manager |
| `mover` | `modify`, `replace` of title, department and manager |
| `leaver` | for each group, `delete` of the member, or `replace` by `ldap.placeholder-member` when it is the last one; then `moddn` to `ldap.former-people-base` |

A `groupOfNames` must have at least one member, so removing its last member is
refused. Tested that way first, the leaver was moved out of the people but stayed
in `vpn-users`, the group it was the only member of — a former employee still on
the VPN. The placeholder member fixes it, since the leaver leaves the group and the group
stays valid.

### Error handling

| what happens | what the integration does |
|---|---|
| an event that is not `joiner`, `mover` or `leaver`, an e-mail that is not one, a joiner without a name | parked at once with the reason |
| the directory refuses a change (the account exists already…) | parked with the result of each change |
| the directory cannot be reached | tried again `ldap.max-redeliveries` times, then parked |
| the directory restarted | the next event opens and authenticates the connection again |

Tested against OpenLDAP with a joiner, a mover, the same joiner again, an unknown
event type, a leaver in two groups — one of which it was the only member of —
then the directory paused, and the directory restarted.

### Things worth knowing

- The `ldif` component answers one result per change — `success`, or the error —
  instead of failing, so the route checks each. An `add` refused because the entry
  exists comes back with an empty result.
- It neither connects nor binds. The route opens and authenticates the connection
  before each use, which also reconnects after a restart of the directory.
- `camel-quarkus-ldif` does not bring the network layer of the Apache LDAP API,
  so the project adds `api-ldap-net-mina` and `api-ldap-codec-standalone`.
- In Groovy, `'false' as boolean` is `true`, which is why the TLS flag is read with
  `.toBoolean()`.
- The uid is the local part of the e-mail address; a company that builds uids
  otherwise changes it in `hr-event.jsonata`.

### Deploying on RMIA Platform

See [How to use](#how-to-use). Run a single replica, so that the events of one
person are applied in order.

## How to use

Every RMIA template is used the same way. A repository is created from it, adapted, then deployed as an integration whose settings — properties, secrets, storage, replicas — are given per environment. Only the values differ, listed below.

### Create the project

1. In **Integration Fabric**, go to **Integrations**, create a repository and choose **Create routes from template**.
2. In **Template Selection**, search for *HR Joiners, Movers and Leavers to LDAP*, or filter on the **RMIA** source, and select it. **What's included** lists what it brings.
3. In **Repo Configuration**, name the repository after what it will do in your company — `hr-account-provisioning`, not `hr-to-ldap-provisioning` — then create. The Web IDE opens on it.
4. Adapt the routes to your systems if needed. The files and their roles are listed on the [Home](#how-it-works) page. Commit.

The repository is a copy, so later changes to the template do not reach it.

### Before the first deployment

- **Secrets** — a stored configuration in Secret Manager holding `LDAP_BIND_PASSWORD`, available in the environment.
- **Kafka topics** — the topics named by `kafka.topic.hr-events`, `kafka.topic.parked`, created on the cluster.
- **Directory** — a service account allowed to add and modify people, move them and change group members; the branches of people, former people and groups, and the placeholder entry for empty groups.
- **Network** — the systems the integration calls reachable from the environment, through a private link for a system inside the company network.

### Deploy it

1. In **Runtime Manager**, go to **Integrations**, choose **Create Integration**, set **Source mode** to **Git** and choose the repository, then a branch in development or a release in test and production.
2. Turn **Expose HTTP Endpoint** off — this integration answers no HTTP call except its health checks — then create.
3. Choose **Bind to environment**.
4. Under **Add Capability**, **Configuration**, add a property file holding the values of the table below for this environment.
5. Under **Add Capability**, **Environment**, add one line per secret, read from the stored configuration — `LDAP_BIND_PASSWORD=secret:<configuration>/<key>`.
6. In **Overview**, open the **Scaling** tab and set the replicas — one, because two would apply the events of one person out of order.
7. Choose **Apply changes**. The environment builds the image from the repository and starts the integration.

A property changed later is applied when the integration restarts; with **Hot Reload** on, a change of the property file restarts it.

### Properties

The values in `application.properties` are defaults for running the project locally. In an environment, each is overridden by the property file of the integration, so write there only what differs.

| property | default | definition | explanation | how to change it |
|---|---|---|---|---|
| `ldap.host` | `ldap.example.internal` | Host of the directory. | — | Property file of the integration, one per environment |
| `ldap.port` | `636` | Port of the directory. | 636 with TLS, 389 without. | Property file of the integration, one per environment |
| `ldap.use-ssl` | `true` | Connects with TLS (LDAPS). | Keep `true` outside a test. | Property file of the integration, one per environment |
| `ldap.bind-dn` | `cn=hr-provisioning,ou=services,dc=firefly,dc=example` | Service account the changes are made with. | Allowed to add and modify people, move them, and change group members. | Property file of the integration, one per environment |
| `ldap.bind-password` | `${LDAP_BIND_PASSWORD:}` | Password of the service account. | Read from the environment, never written in the file. | Stored configuration in Secret Manager, given to the integration as the environment variable `LDAP_BIND_PASSWORD` |
| `ldap.timeout` | `10000` | Milliseconds to wait for the directory. | — | Property file of the integration; the default suits most cases |
| `ldap.people-base` | `ou=people,dc=firefly,dc=example` | Branch of the active people. | — | Property file of the integration, one per environment |
| `ldap.former-people-base` | `ou=former-people,dc=firefly,dc=example` | Branch a leaver is moved to. | Keeps the entry, its history and its references, out of the people searched by applications. | Property file of the integration, one per environment |
| `ldap.groups-base` | `ou=groups,dc=firefly,dc=example` | Branch of the groups. | — | Property file of the integration, one per environment |
| `ldap.placeholder-member` | `cn=no-members,ou=groups,dc=firefly,dc=example` | Member put in a group whose last member leaves. | A `groupOfNames` cannot be empty; the placeholder keeps the group without keeping the leaver in it. | Property file of the integration, one per environment |
| `ldap.max-redeliveries` | `3` | Retries when the directory cannot be reached. | After them, the event is parked. | Property file of the integration; the default suits most cases |
| `ldap.redelivery-delay` | `5000` | Milliseconds before the first retry, doubled each time. | — | Property file of the integration; the default suits most cases |
| `kafka.brokers` | `localhost:9092` | Kafka bootstrap servers. | Comma-separated `host:port`. A secured cluster also needs `camel.component.kafka.security-protocol`, `sasl-mechanism` and `sasl-jaas-config` in the same property file, the JAAS configuration from a stored configuration. | Property file of the integration, one per environment |
| `kafka.group-id` | `hr-to-ldap-provisioning` | Consumer group. | — | Property file of the integration, one per environment |
| `kafka.topic.hr-events` | `hr.events` | Topic of the HR events. | Joiners, movers and leavers, as the HR system publishes them. | Property file of the integration, one per environment |
| `kafka.topic.parked` | `hr.events.parked` | Topic of the events not applied. | As received, with `x-parking-reason` and `x-uid`. | Property file of the integration, one per environment |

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

The template makes the HR system the source of who has an account, and closes the
gap between a departure and the removal of access.

### Accounts from the HR system of record (any company)

The HR information system (Workday, SAP SuccessFactors, Lucca, Personio…) knows
arrivals, changes and departures; IT creates and removes accounts by hand from
e-mails.

| Role | System | Hosting | Protocol |
|---|---|---|---|
| Source | HRIS events, published by its connector or webhooks | SaaS | Kafka `hr.events`, JSON |
| Directory | OpenLDAP or another LDAPv3 directory | On-premise | LDAPS |

- **Adapt** — `hr-event.jsonata` to the HR event format and the uid rule of the
  company; the groups given to a joiner by department.
- **Why this template** — a leaver leaves every group the moment the event
  arrives; nothing is deleted, the entry is kept for audits.

### Seasonal and contract workers (retail, logistics)

Hundreds of temporary workers arrive and leave each season; their accounts must
not outlive their contracts.

| Role | System | Hosting | Protocol |
|---|---|---|---|
| Source | Staffing or HR system | SaaS | Kafka |
| Directory | Directory used by the warehouse and store applications | On-premise | LDAPS |

- **Adapt** — the leaver event sent on the contract end date; the parked topic
  watched by the identity team.

### Reorganisations (any company)

A reorganisation moves people between departments and managers in one go.

| Role | System | Hosting | Protocol |
|---|---|---|---|
| Source | HRIS mass update | SaaS | Kafka, one mover event per person |
| Directory | Company directory | On-premise | LDAPS |

- **Adapt** — consumers of the directory that depend on `manager` (approval
  workflows) see the change as soon as it is applied.

### When it does not fit

- A target that is a cloud identity provider is provisioned with SCIM, over HTTPS.
- Passwords must be set. An initial password is the identity system's job, not
  an LDIF written from HR data.
