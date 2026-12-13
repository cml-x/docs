---
title: Asset Template Reference
sidebar_position: 2
---

**Templates** is the asset search restricted to the type `template`, meaning repositories that can be
used as the starting point of a new one.

Rationale: [What an asset template gives you](/library/asset-catalog-model#what-an-asset-template-gives-you).

## Where templates come from

| Source | How it appears here |
|---|---|
| Your organization | A repository becomes a template through **Actions**, **Set as template**. See [Repository templates](/projects/create-template) |
| The platform | Ready-made templates in the **RMIA** index, listed in the [RMIA template reference](/projects/template-catalog) |

## Use a template

1. Open the template and read its documentation to learn which systems it connects, which properties
   and stored configurations it expects.
2. In **Integration Fabric**, create a repository with **Create routes from template** and
   select it. See [Create from a template](/projects/tasks/create-from-a-template).
3. Set the properties it expects, then deploy.

:::tip[Search by topic]
Topics are the reliable way to find a template: the system (`sap`, `salesforce`, `kafka`), the
protocol (`sftp`, `jms`, `rest`), the pattern (`content-based-router`, `aggregator`).
:::

:::warning[A template is a starting point, not a dependency]
Because it is copied, a fix made later in the template does not reach your repository. If you
need shared logic that stays up to date, publish it as a **Kamelet** and use it from your routes.
:::
