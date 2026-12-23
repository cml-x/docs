---
title: Schema Registry Reference
sidebar_position: 3
---

**Schemas** is a registry for the **contracts** of your APIs and messages, such as the OpenAPI document
of a REST API, the Avro schema of the records on a Kafka topic or the JSON Schema of a payload.

Rationale: [Why contracts are kept apart from repositories](/projects/getting-start#why-contracts-are-kept-apart-from-repositories).

## Data model

The registry has three levels. A **group** holds the contracts of one business unit; an **artifact**
is one contract; a **version** is one state of its content. You address a contract by group,
artifact and version.

| Level | What it is | Constraint |
|---|---|---|
| **Group** | The contracts of one business unit | Set by the console to the identifier of the unit |
| **Artifact** | One contract, in one format | Its **Artifact ID** can never be changed |
| **Version** | One state of the content | Earlier versions stay readable |

## Permissions on schemas

A role of the business unit gives access to its schemas through the **Artifact (registry)**
permissions, in the **Project Manager** category. They apply in the console and to the OpenAPI
import of the integration editor. The schemas of another business unit are never listed.

| Permission | Allows |
|---|---|
| **View** | Listing schemas, reading their versions and content, importing an OpenAPI document |
| **Edit** | Creating a schema or a version, changing descriptions and labels, publishing a draft |
| **Delete** | Deleting a version, or a schema with all its versions |

To change what a role allows, see [Create and manage roles](/access/create-and-manage-roles).

## Schema Formats

The format is chosen when the artifact is created and tells the editor how to validate and
display the content.

| Format | Describes | Typical use |
|---|---|---|
| **OpenAPI 3.0** | The paths, operations and payloads of a REST API | The contract of an API exposed through a gateway |
| **AsyncAPI 2.x** | The channels, messages and bindings of an event-driven API | Topics and queues shared between integrations |
| **JSON Schema** | The structure of a JSON document | Validating a payload in a route |
| **Avro** | A record, for compact binary serialization | Kafka records with schema evolution |

## Artifact metadata

The ID is the technical identifier consumers use; the name and description are for people
browsing the registry. Because the ID cannot be changed, treat it like an API and keep it lowercase, stable,
without a version number in it, since versions are a separate level.

| Field | Rule |
|---|---|
| **Artifact ID** | Starts with a letter or a digit; letters, digits, dots, dashes and underscores. Immutable |
| **Name** | 200 characters at most |
| **Description**, **Labels** | Free |

## Compatibility between versions

The registry stores every version you publish; it does not stop you from publishing a breaking
one. Compatibility is a discipline of whoever owns the contract:

- **Adding an optional field** is safe, because consumers that do not know it ignore it.
- **Removing or renaming a field, or changing a type** breaks consumers. Publish it as a new
  major version and keep the previous one in service until every consumer has moved.

:::warning[A new version does not migrate anyone]
Publishing version 4 changes nothing for a consumer reading version 3. Plan the migration of
each consumer; the registry only makes both versions available.
:::

## Related pages

- [Create a schema artifact](/projects/tasks/create-a-schema)
- [Add a schema version](/projects/tasks/add-a-schema-version)
