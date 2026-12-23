---
title: Asset Catalog Reference
sidebar_position: 1
---

**Assets Explorer** is a search engine over what already exists, namely the repositories, templates and
releases of your organization, and the public catalogs of Apache Camel and RMIA Platform.

Rationale: [Why search before building](/library/asset-catalog-model#why-search-before-building).

## What is indexed

Nothing is published by hand in the common case. Three things make something an asset:

- a repository is **set as template**. See [Repository templates](/projects/create-template);
- a **release** is created on a repository. See [Releases](/projects/create-release);
- a version of a **schema** is published. See [Schema Registry Reference](/projects/schemas#published-schemas-in-the-asset-catalog).

So the catalog reflects what teams actually released, not a list someone maintains.

A change made in the console or through the API shows in the catalog within seconds. One made directly
in the Git provider, with a push of `.camel.json` or a release created there, shows within six hours.
This holds for every provider, and there is no webhook to configure.

## Search indexes

An index is a collection the search runs over. The selector chooses one or several.

| Index | Content | Use it to find |
|---|---|---|
| **My Org** | Repositories, templates, releases and published schemas of the business unit | What your colleagues built |
| **Apache Camel** | The Apache Camel catalog | A component or a Kamelet of the project |
| **RMIA** | The catalog published by the platform | Ready-made templates |

## Search Facets

Facets narrow a search to a kind of asset. They are computed from the results, so a facet only
offers values that exist.

| Facet | Values | Typical use |
|---|---|---|
| Type | `release`, `template`, `schema` | `template` for "Something I can start from" |
| Topics | The topics of the repositories, the labels of the schemas | topic `sap` for "Anything about SAP" |
| Visibility | Public or private | — |
| Owner | The organization that owns the asset | "What team X published" |

:::tip[Topics are what make an asset findable]
Search matches names, descriptions and topics. An asset named `flow-12` with no topic is
invisible. Add topics for the system, the protocol and the pattern when you publish.
:::

The **Templates**, **Schemas** and **Releases** entries of the menu are this search with the type facet
set to `template`, `schema` or `release`. **Components** opens it with no filter: it shows the Kamelets,
the components and the published schemas.

## Asset page

{/* screenshot: assets-asset-page */}

Opening an asset shows what it is and where it comes from, so that you can decide whether to
reuse it before opening its repository.

| Element | Content |
|---|---|
| **Asset Details** | Type, version, author, default branch, size, creation, last update and publication dates |
| **Topics** | Add or remove topics |
| **Version Manager** | The versions of the asset |
| Documentation | The documentation of the asset, rendered from its repository |

A schema has a page of its own: the documentation of a published version, or its source, with its format,
description and labels. **Open in Integration Fabric** leads to its drafts, rules and older versions.
Opening it takes the **View** right on schemas ([permissions](/projects/schemas#permissions-on-schemas)).

:::info[Read the documentation and the dates]
An asset last updated two years ago for a system that has since changed may cost more to adapt
than to rewrite. The dates and the version history tell you whether it is maintained.
:::

## Related Tasks

| Task | Page |
|---|---|
| Search with indexes and facets | [Search the asset catalog](/library/tasks/find-an-asset) |
| Make something reusable | [Publish an asset](/library/tasks/publish-an-asset) |
| Choose or add a version | [Manage asset versions](/library/tasks/manage-versions) |
