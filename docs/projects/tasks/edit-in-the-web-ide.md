---
title: Edit in the Web IDE
sidebar_position: 3
---

Open a repository in the editor of the platform to write and change routes, without installing anything.

## How it works

The Web IDE opens a repository in the route designer of the platform, in the browser. It is the quickest way to change a route without cloning anything. What you save there becomes commits, exactly as with a Git client.

:::warning[Saving is not deploying]
A commit changes the repository only. The change runs once an integration built from that branch is applied.
:::

## Prerequisites

- A repository. See [Create a repository](/projects/tasks/create-a-repository).

## Procedure

{/* screenshot: projects-tasks-edit-in-the-web-ide */}

1. In **Integration Fabric**, go to **Integrations** and open the repository.
2. Choose **Edit in Web IDE**.
3. Change the files, then commit your changes.
4. Back on the repository, the **changes** show the commits, with their message and author.

## Behavior and limits

- Committing does not deploy anything. Deployment happens from an integration built from a branch or a release.
- The repository can also be cloned and edited with your own tools; both ways end in the same commits.

## See also

- [Getting started with Project Manager](/projects/getting-start)
- [Create a release](/projects/tasks/create-a-release)
