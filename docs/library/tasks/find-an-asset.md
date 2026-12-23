---
title: Search the Asset Catalog
sidebar_position: 1
---

Look in the catalogue for what already exists (a template, a connector, a schema, a release) before building it again.

## How it works

The catalog searches names, descriptions and topics across your organization and the public catalogs. Indexes choose where to search; facets narrow the results by type, topic or owner.

:::tip[No result does not mean it does not exist]
Clear the facets and try the name of the system rather than the name you would have given the project.
:::

## Prerequisites

- Access to **Assets Explorer**.

## Procedure

{/* screenshot: library-tasks-find-an-asset */}

1. Open **Assets Explorer**.
2. Search by name, or filter by type and by topic.
3. Open an asset to read what it is, who owns it and its versions.
4. Use it to start a repository from a template, add a connector to a route or deploy a release.

## Behavior and limits

- **Templates**, **Schemas** and **Releases** in the menu show that kind of asset only.
- Topics are how assets are found, so search the system (`sap`, `kafka`), the protocol (`sftp`) or the pattern.
- Nothing appears when a filter is too narrow. Clear the filters before concluding it does not exist.

## See also

- [Assets](/library/assets)
- [Templates](/library/templates)
- [Start from a template](/projects/tasks/create-from-a-template)
