---
title: Schema Registry Reference
sidebar_position: 3
---

**RMIA Schema Registry** keeps the **contracts** of your APIs and messages, such as the OpenAPI document
of a REST API, the Avro schema of the records on a Kafka topic or the JSON Schema of a payload. It opens
from **Schema Registry**, in the menu of **Integration Fabric**, and comes with every business unit: there is
nothing to activate.

Rationale: [Why contracts are kept apart from repositories](/projects/getting-start#why-contracts-are-kept-apart-from-repositories).

## Data model

The registry has three levels. A **group** holds the contracts of one business unit; an **artifact**
is one contract; a **version** is one state of its content. You address a contract by group,
artifact and version.

| Level | What it is | Constraint |
|---|---|---|
| **Group** | The contracts of one business unit | Set by the console to the identifier of the unit |
| **Artifact** | One contract, in one format | Its **Identifier** can never be changed |
| **Version** | One state of the content | Earlier versions stay readable |

## Permissions on schemas

A role of the business unit gives access to its schemas through the **Artifact (registry)**
permissions, in the **Project Manager** category. They apply in the console and to the OpenAPI
import of the integration editor. The schemas of another business unit are never listed.

| Permission | Allows |
|---|---|
| **View** | Listing schemas, reading their versions and content, importing an OpenAPI document |
| **Edit** | Creating a schema or a draft, changing descriptions and labels, publishing, commenting, setting the rules |
| **Delete** | Deleting a version, or a schema with all its versions |

To change what a role allows, see [Create and manage roles](/access/create-and-manage-roles).

## Schema Formats

The format is chosen when the schema is created. It decides how the content is checked, compared
and documented.

| Format | Describes | Typical use |
|---|---|---|
| **OpenAPI 3.0** | The paths, operations and payloads of a REST API | The contract of an API exposed through a gateway |
| **AsyncAPI 2.x** | The channels, messages and bindings of an event-driven API | Topics and queues shared between integrations |
| **JSON Schema** | The structure of a JSON document | Validating a payload in a route |
| **Avro** | A record, for compact binary serialization | Kafka records with schema evolution |
| **Protobuf**, **GraphQL**, **XSD**, **WSDL** | A gRPC, GraphQL, XML or SOAP contract | Written as text, shown as source |

## Artifact metadata

The ID is the technical identifier consumers use; the name and description are for people
browsing the registry. Because the ID cannot be changed, treat it like an API and keep it lowercase, stable,
without a version number in it, since versions are a separate level.

| Field | Rule |
|---|---|
| **Identifier** | Starts with a letter or a digit; letters, digits, dots, dashes and underscores. Immutable |
| **Name** | 200 characters at most |
| **Description**, **Labels** | Free |

## Version states

| State | Meaning |
|---|---|
| **Draft** | The content can still change. No rule is checked |
| **Published** | The content is fixed and offered to consumers |
| **Deprecated** | Still readable, but no longer recommended. It can be published again |
| **Disabled** | Kept in the registry without being offered |

## Draft editor

**Open in the editor** opens a draft in the console, with up to four tabs.

| Tab | Formats | What it does |
|---|---|---|
| **Visual** | OpenAPI 2.0 and 3.0, AsyncAPI 2 | Forms for the paths or channels, the operations and the data types |
| **Source** | All | The text itself, in JSON, YAML or the language of the format |
| **Preview** | OpenAPI, JSON Schema | The documentation that consumers will read |
| **Changes** | All | The lines that differ from the last saved content |

OpenAPI 3.1 and AsyncAPI 3 documents are edited in **Source**.

A change made in **Visual** rewrites the document. The order of the keys is kept. In YAML, the comments
are removed and the anchors are replaced by what they stand for. Integers above 2^53 are rounded. The
editor warns when a document contains any of these.

Nothing is saved until you select **Save** (or press Ctrl+S). When someone else saved the same draft in
the meantime, your content is not saved over theirs: compare the two, then take theirs or keep yours.

## Documentation viewers

The **Documentation** tab of a schema shows one version, as documentation or as source.

| Format | Viewer |
|---|---|
| **OpenAPI** | Redoc: operations, parameters, payloads and samples, with a search |
| **JSON Schema** | Properties with their types and constraints, beside a generated example |
| Other formats | Source only |

## Published schemas in the asset catalog

A schema with a published version appears in [Assets Explorer](/library/assets) under its latest one.
The catalog holds its name, description, format, version and labels; its content stays in the registry.

| Action | In the catalog |
|---|---|
| Publishing a version | The schema appears, or shows the new version |
| Changing the name, the description or the labels | The entry changes with them |
| Deprecating, disabling or deleting a version | The previous published version takes its place. Without one, the schema leaves the catalog |
| Deleting the schema | The schema leaves the catalog |

Drafts are never listed. The catalog usually follows within a few seconds. If it cannot be reached, the action still
succeeds and the entry is updated later.

## Rules checked at publication

Two rules can refuse the publication of a draft. The **Rules** button of the list sets them for the
business unit; the **Rules** tab of a schema replaces them for that schema. Without any rule, every
version is accepted.

| Rule | Checks | Levels |
|---|---|---|
| **Validity** | The content against its format | No check, writing only, complete |
| **Compatibility** | The content against the published versions | No check, consumers first, producers first, both ways; against the previous version or all of them |

With **Consumers first**, whoever reads with the new version understands the data written with the
previous one. **Producers first** is the reverse. Compatibility is checked for OpenAPI, JSON Schema,
Avro and Protobuf; the versions of the other formats are not compared.

## Compatibility between versions

Whatever the rules, some changes are safe and others are not:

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
- [Changing a message schema without breaking its consumers](https://blog.rmia.io/changing-a-schema-without-breaking-consumers), on the blog: what each compatibility rule accepts for an Avro record
