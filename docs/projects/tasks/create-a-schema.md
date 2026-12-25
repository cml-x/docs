---
title: Create a Schema Artifact
sidebar_position: 6
---

Store the contract of an API or of a message (its fields and their types) so that integrations and teams share one definition.

## How it works

Contracts are kept in RMIA Schema Registry. An artifact is one contract (an OpenAPI document, an Avro schema) stored under a stable identifier and versioned on its own. Producers and consumers refer to it instead of exchanging files.

:::danger[The identifier is permanent]
It cannot be changed after creation. Choose a stable, lowercase identifier without a version number in it.
:::

## Prerequisites

- The **Edit** permission on [the schemas of the business unit](/projects/schemas#permissions-on-schemas).

## Procedure

{/* screenshot: projects-tasks-create-a-schema */}

1. In **Integration Fabric**, go to **Schema Registry** and select **New schema**.
2. Choose what you want to describe. The format follows from this choice.
3. Choose the starting content: empty, an example, or a file from your computer.
4. Give the name, the identifier and the first version, then select **Create the schema**.

The schema is created as a draft. Publish it from its page when it is ready.

## Parameters

| Field | What it is | Default |
|---|---|---|
| **Format** | **OpenAPI 3.0** for REST APIs, **AsyncAPI 2.x** for event-driven ones, **JSON Schema** for JSON data, **Avro** for compact serialisation, **Protobuf**, **GraphQL**, **XSD** and **WSDL** as text. | — |
| **Name** | A readable name. | — |
| **Identifier** | What the systems use to refer to the schema. It cannot be changed afterwards. | Made from the name |
| **First version** | Its number. | `1.0.0` |
| **Description** | What the schema represents. | — |

## Behavior and limits

- An identifier that is already used in the business unit is refused.
- Schemas are versioned on their own, so a contract can stay stable while the code behind it changes.

## See also

- [Getting started with Project Manager](/projects/getting-start)
- [Add a version to a schema](/projects/tasks/add-a-schema-version)
- [Schemas](/projects/schemas)
