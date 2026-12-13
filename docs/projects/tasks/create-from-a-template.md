---
title: Create From a Template
sidebar_position: 2
---

Create a repository that already holds a working integration, taken from a template, instead of an empty one.

## How it works

Starting from a template gives you routes that already run and the conventions of whoever published it. The content is copied, so your repository is independent from the first commit.

:::info[Read what the template expects]
Its documentation lists the properties and stored configurations to create before the first deployment.
:::

## Use cases

When a template matches what you are about to build, such as an API over a database, a file transfer or a queue listener. The templates the platform provides, and what each expects, are in the [RMIA template reference](/projects/template-catalog).

## Prerequisites

- A business unit in which you may create repositories.

## Procedure

{/* screenshot: projects-tasks-create-from-a-template */}

1. In **Integration Fabric**, go to **Integrations**, then create a repository and choose **Create routes from template**.
2. In **Template Selection**, search and filter, then select a template. **What's included** lists what it brings.
3. In **Repo Configuration**, name the repository, then create.
4. Open the repository and adapt the routes to your systems.

## Behavior and limits

- A template is copied when the repository is created. Later changes to the template do not reach your repository.
- Any repository of yours can become a template. See [Share a repository as a template](/projects/tasks/share-as-a-template).

## See also

- [Source and release model](/projects/getting-start)
- [RMIA template reference](/projects/template-catalog)
- [Troubleshoot Camel YAML routes and components](/projects/troubleshoot-camel-routes)
- [Templates](/library/templates)
