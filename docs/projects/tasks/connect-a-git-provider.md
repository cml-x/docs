---
title: Connect a Git Provider to a Business Unit
sidebar_position: 0
---

Choose where the repositories of a business unit are stored, either the Managed Git Provider the platform
runs or a GitLab, GitHub or Gitea of your own.

## How it works

A business unit has one Git source, shared by all its projects. Every repository created in
**Integrations** goes there, and the platform reads and writes it on behalf of the business unit.
It creates repositories, commits the changes made in the designer, lists branches and tags,
publishes releases and manages the teams that may work on a repository.

Two kinds of source exist.

**The Managed Git Provider** is the default. The platform runs it in the same region as the
business unit, so the repositories, their history and their releases are stored in that region and
never leave it. There is nothing to set up. When it is chosen, the platform creates an
organization named after the business unit, gives the user who chose it an account on first use,
and keeps an access token for it. Each business unit has its own organization; one business unit
cannot see the repositories of another.

**A provider of your own** (GitLab, GitHub or Gitea) keeps the repositories where your teams
already work, under your own rules for access, review and retention. The platform then reaches it
with three things: the address of the server, the group or organization the repositories live in,
and an access token. The data is stored wherever that provider stores it, which the platform does
not choose.

:::info[The connection is tried before it is saved]
Before keeping a provider of your own, the platform asks it for one repository of the group with
the token given. If the provider refuses, nothing is saved, and the page says why, whether it is a token it does
not accept, a group it does not know, or a token that may not read the group.
:::

## Use cases

- **Start right away**: keep the Managed Git Provider. It suits a first project and any business
  unit with no Git server of its own.
- **Keep the repositories with the rest of your code**: connect the GitLab, GitHub or Gitea your
  teams use, so the integrations follow the same reviews, the same backups and the same access
  rules as the other projects.
- **Keep the data in your region**: the Managed Git Provider stores the repositories in the region
  of the business unit. A provider of your own stores them wherever it is hosted.

## Prerequisites

- A business unit in which you may change the Git source.
- For a provider of your own, a group or organization that already exists on it, and an account
  that may create an access token with the permissions listed below.

## Procedure

{/* screenshot: projects-tasks-connect-a-git-provider */}

1. In **Integration Fabric**, open **Integrations**, then the settings button (the gear icon,
   **Git Source**) next to **Create a project**. When the business unit has no source yet, the
   list of projects sends you there.
2. Select the provider among **Managed Git Provider**, **GitLab**, **GitHub** and **Gitea**. The
   provider in use is marked with a blue border and a check.
3. For the Managed Git Provider, there is nothing else to enter. The platform sets it up and the
   page shows it as the current source.
4. For a provider of your own, create the access token on the provider first (see the next
   section), then enter the address, the group or organization, and the token.
5. Select **Save**. The connection is tried; once it works, the source is kept and the projects
   of the business unit are read from it.

To change the token later, open the current source and select **Edit**. To move to another
provider, select **Change source**.

## Permissions to give, provider by provider

The token is used for every operation the platform performs, so it must be allowed to do all of them
on the group or organization, not only to read it.

### GitLab

On GitLab.com or a GitLab you host.

1. Open the group the repositories will live in, then **Settings → Access tokens**. A personal
   token of a member of the group also works (**Edit profile → Access tokens**).
2. Add a token with the **api** scope.
3. Give it the **Maintainer** role on the group. Maintainer may create repositories, push,
   create tags and releases, and manage members. Deleting a repository from the console needs the
   **Owner** role. Without it, delete repositories in GitLab itself.
4. Set an expiry date that suits your rules, and note it, because once the token expires, the business
   unit can no longer reach its repositories until a new token is entered.
5. Copy the token, which GitLab shows only once.

In the form, the **Group** is the full path of the group, with its parents for a subgroup
(`my-company/integrations`). Leave the address empty for gitlab.com.

### GitHub

On GitHub.com or GitHub Enterprise Server.

1. Open **Settings → Developer settings → Personal access tokens → Tokens (classic)**.
2. Generate a token with the **repo** scope, with which it creates repositories, pushes, creates tags and
   releases.
3. Add **admin:org** if the teams of the repositories are managed from the platform, and
   **delete_repo** if repositories are deleted from the console.
4. If the organization uses single sign-on, authorize the token for it (**Configure SSO**).
5. Copy the token, which GitHub shows only once.

In the form, the **Organization** is the name of the organization, or of the user, that owns the
repositories. Leave the address empty for github.com; for GitHub Enterprise Server, enter its
address.

### Gitea

On a Gitea you host.

1. Open **Settings → Applications**, then **Generate New Token**.
2. Give it **read and write** access to **repository** and **organization**, because the platform creates
   repositories in the organization and manages its teams.
3. The account that creates the token must be an owner of the organization, or a member of a team
   allowed to create repositories in it.
4. Copy the token, which Gitea shows only once.

In the form, enter the address of your Gitea and the name of the organization.

## Parameters

| Field | What it is | Default |
|---|---|---|
| **Address** | The address of the Git server. | `https://gitlab.com` for GitLab, `https://github.com` for GitHub, none for Gitea |
| **Group** or **Organization** | Where the repositories of the business unit live on the provider. | — |
| **Access token** | The token created on the provider, with the permissions above. It is never shown again once saved. | — |

## Behavior and limits

- **One source for the whole business unit.** All its projects are stored on the same provider.
- **Changing the source moves no repository.** The repositories stay on the provider they were
  created on, and the business unit lists the repositories of the new source only. Move them
  yourself first (a push to the new provider keeps their history) if the projects must follow.
- **Going back to the Managed Git Provider** sets it up again as when it was first chosen, with its
  organization, the account and a new access token. The token of the previous provider is no
  longer kept.
- **Deleting the source deletes no repository.** It only removes the connection, and the business unit
  then lists no project until a source is chosen again.
- **A token that expires or is revoked** stops every operation on the repositories. Enter a new
  one with **Edit**; the projects come back as they were.

## See also

- [Create a repository](/projects/tasks/create-a-repository)
- [Repository reference](/projects/repos)
- [Getting started with Project Manager](/projects/getting-start)
