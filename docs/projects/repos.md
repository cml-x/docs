---
title: Repository Reference
sidebar_position: 2
---

**Integrations**, in the menu of Integration Fabric, lists the Git repositories of the business
unit. Each repository is one project. This page describes what the page of a repository shows
and what each action does.

## Repository page

{/* screenshot: projects-repository-page */}

The page of a repository is its control panel. It shows what the repository is, lists its
releases, and gives access to the editor and to the actions below. It does not show the files
themselves; those are read and edited in the Web IDE. **Overview**, **Changes**, **Documentation**
and **Deployments** are opened from the side menu.

| Element | What you find there |
|---|---|
| **Overview** | The releases of the repository, newest first, beside its details: default branch, size, topics and dates. **Draft** marks a release not yet published, **Pre** a pre-release |
| **Changes** | The commit history, searchable by message or author. Use it to check that a change is committed before releasing |
| **Documentation** | The wiki of the repository: its pages in Markdown, read and edited in place. A repository without a wiki offers **Create the documentation**, which adds a first page named `Home`. Someone who can only read the repository reads the pages and cannot change them |
| **Deployments** | Kamelet repositories only. Lists where the Kamelet is applied, per environment, and lets you deploy it. Routes are deployed through an integration in Runtime Manager |
| **Edit in Web IDE** | Opens the repository in the route designer of the platform |
| **Apply** | Applies the Kamelet to an environment, for Kamelet repositories only |
| **Actions** | The menu described in the next section |

## Actions menu

The **Actions** menu gathers what is done occasionally.

| Action | What it does |
|---|---|
| **Edit metadata** | Changes the description and the topics |
| **Set as template** | Makes the repository a [template](/projects/create-template) others can start from |
| **Delete project** | Deletes the repository, once `delete` is typed to confirm |

:::danger[Deleting a repository is irreversible]
The code, the issues and every release are deleted. An integration already built from it keeps
running on its existing image, but can never be rebuilt. Check in Runtime Manager that no
integration still points at the repository.
:::

## Naming rules

The name of a repository becomes part of its address and is what integrations refer to. Choose
it to last, because renaming means updating every integration that builds from it.

| Field | Rule |
|---|---|
| **Name** | Starts with a letter or a digit; then letters, digits, dashes, dots and underscores |
| **Description** | Optional, 100 characters at most |

## Repository Topics

Topics are free labels on a repository. They matter for two reasons. The platform uses one of
them to record the project type. And the search of [Assets Explorer](/library/assets) matches
them, so a repository with the topics `kafka`, `sftp` or `salesforce` is found by someone looking
for an existing integration with that system, where a bare name such as `flow-12` is not.

## Working with a Git client

A repository is an ordinary Git repository. Cloning it and pushing commits from your own tools
gives the same result as the Web IDE. The commits appear under **Changes** and are built the
same way.

## Related pages

- [Releases](/projects/create-release)
- [Build from a Git repository](/tutorial/from-git)
