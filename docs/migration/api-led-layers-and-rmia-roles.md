---
title: API-led Layers and Their Counterparts in the RMIA Model
description: How the experience, process and system APIs of an API-led estate translate into the entries, business flows and connectors of RMIA, and what each becomes on the platform.
sidebar_position: 2
---

API-led connectivity divides an estate into experience, process and system APIs.
[RMIA](https://model.rmia.io/), the reference model the platform implements, also has three roles:
entries, business flows and connectors. The two divisions line up closely, so most of an API-led
design can be kept during a migration. They differ in the reason a component exists and in how data
moves between components.

## Layers and roles

| API-led layer | RMIA role | What both ask of it |
|---|---|---|
| Experience API | Entry | One component per channel or consumer. It adapts the exchange and holds no business rule |
| Process API | Business flow | The logic of one business process, independent of the channels and of the systems |
| System API | Connector | The single access to a system, whose format and technology stop there |
| Messaging between applications | Event bus | A transport where the publisher does not know who subscribes. In RMIA it belongs to no role |

In RMIA the word *connector* names a component of your estate, the one door to a system. The
Anypoint connector used inside a system API corresponds to an Apache Camel component.

## What each role becomes on the platform

| RMIA role | On RMIA Platform |
|---|---|
| Entry called over HTTP | An [integration](/runtime/integrations) published by an [API instance](/api-manager/api-instances) on a gateway, whose [policies](/api-manager/policies) identify the caller and apply its quota |
| Entry for files or partners | An integration that reads the files or receives the partner protocol, such as [AS2](/projects/templates/as2-inbound-edi-to-kafka) |
| Business flow | An integration, reached from inside the environment or fed by topics |
| Connector | An integration that alone holds the credentials of its system, stored in [Secret Manager](/config-sources/getting-start) |
| Event bus | A Kafka cluster of [RMIA Event Streams](/messaging/getting-start), or one you already run |

A role is a responsibility and does not fix the number of deployments. Integrations that must be
released together go in an [integration group](/runtime/integration-groups).

## Details of the translation

| In an API-led estate | In RMIA |
|---|---|
| RAML or OpenAPI specification of the experience API | Contract of the entry, with the expected volumes and the service level |
| DataWeave script that reshapes a payload for a channel | Translation between the external format and the published language of the domain |
| Client ID enforcement and rate limiting | Identification of the emitter and quotas at the border |
| Common data types shared through Anypoint Exchange | Published language, one per domain |
| Scheduler inside a process application | Business schedule, a trigger the flow owns |
| State kept in Object Store between two steps | Wait, persisted with an owner and a deadline |
| Listener on new or updated objects, with its watermark | Data-change trigger of the connector, with a resume point |
| Until Successful scope and reconnection strategy | Technical retry, in the connector only |
| Error handler that undoes earlier steps | Compensation, decided by the flow |
| Anypoint MQ | Event bus |
| Anypoint Exchange | Catalog, which also records the triggers and the owners |

## Habits to correct during the migration

| Common in an API-led estate | What RMIA asks |
|---|---|
| A process API calls another process API | A flow never calls another flow synchronously. Domains react to each other's events |
| An experience API calls a system API for a simple read | An entry never calls a connector. The read goes through a flow, often from a local copy fed by events |
| File and EDI exchanges sit wherever there is room | Files and partners arrive through an entry, and each trigger has an owner |
| Requests are the default between layers | Events are the default between domains. A synchronous call is kept for what the caller cannot go on without |

## Merging layers

Three APIs that served one need can become one integration when nothing separates them but the
layers. Keep a component apart when it protects something of its own: the format of an external
partner, the rule of a process, or a system with its credentials and its limits.

## Related pages

- [Migrate a Mule Flow to a Camel Integration](/migration/migrate-a-mule-flow-to-a-camel-integration)
- [Layered Overview of the Model](https://model.rmia.io/model/layered-overview/) and
  [Scope, Assumptions and Normative Terms](https://model.rmia.io/model/scope-and-assumptions/), in RMIA
- [What is reuse still worth in API-led connectivity?](https://blog.rmia.io/api-led-connectivity-outdated), on the blog
