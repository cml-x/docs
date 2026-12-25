---
title: Add a Schema Version
sidebar_position: 7
---

Publish a new version of a schema while keeping the earlier ones available.

## How it works

A new version records a change to a contract while keeping the earlier versions available. Consumers move to it when they are ready.

:::warning[Publishing does not migrate consumers]
A breaking change needs a plan for each consumer; the registry only keeps both versions readable.
:::

## Prerequisites

- A schema. See [Create a schema](/projects/tasks/create-a-schema).
- The **Edit** permission on [the schemas of the business unit](/projects/schemas#permissions-on-schemas).

## Procedure

{/* screenshot: projects-tasks-add-a-schema-version */}

1. In **Integration Fabric**, go to **Schema Registry** and open the schema.
2. Select **New draft**. It starts from the content of the latest version; to start from another one, use the menu of that version in the **Versions** tab.
3. Give the version number, describe what changes, then select **Create the draft**.
4. Change the content in the [draft editor](/projects/schemas#draft-editor), then select **Save**.
5. Check the **Changes** tab. To compare with another version, use **Compare versions** in the **Actions** menu of the schema.
6. Select **Publish**.

## Parameters

| Field | What it is | Default |
|---|---|---|
| **Version number** | The number of the new version. | The latest version, its last number increased by one |
| **What changes in this version** | Shown in the list of the versions. | — |

## Behavior and limits

- Adding a field that is optional keeps existing consumers working. Removing or renaming a field breaks them, so publish it as a new major version.
- When a rule refuses the draft, the page lists what it refuses and the draft stays as it is. See [Rules checked at publication](/projects/schemas#rules-checked-at-publication).
- Earlier versions stay readable, and a consumer moves to the new one when it is ready.

## See also

- [Create a schema](/projects/tasks/create-a-schema)
