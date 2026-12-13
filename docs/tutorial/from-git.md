---
title: 7. Build From Git
sidebar_position: 8
---

Inline mode is the fastest way to start. As soon as an integration matters, its source belongs in
a repository, where it is reviewed, versioned and released like any other code.

This step is a detour. The integration does the same thing, built from Git.

## Inline source versus Git source

Both modes build the same integration. They differ in where the source lives and in what you can do with it.

| | Inline | Git |
|---|---|---|
| Where the route lives | In the integration, in the console | In a repository |
| History and review | Revisions of the integration | Commits, branches, merge requests |
| What is deployed | What was typed | A branch, or a release |
| Several files, tests, shared code | Possible, quickly awkward | Natural |
| Best for | Trying something, a small route, a demonstration | Anything that goes to production |

Nothing else changes. Settings, deployment, exposure and security work the same in both modes.

## Repository layout

In **Integration Fabric**, create a repository for the integration (or use one you already have) and add the route to it:

```text title="A repository for the integration, for example"
orders-api/
└── src/main/resources/routes/
    └── orders.camel.yaml
```

Commit it. When the route is ready to be deployed, create a **release**, which is a named, fixed version
of the repository.

## Git source by repository, branch or release

{/* screenshot: tutorial-git-project */}

Create a new integration, or edit `orders-api`, and set **Source mode** to **Git**. In **Git
Project**:

1. choose the **repository**;
2. choose what to build, either a **branch**, to follow its latest commit, or a **release**, to deploy
   exactly that version.

For a private repository, the integration needs credentials, in a configuration of the kind
[Git Repository Credentials](/config-sources/templates#git-repository-credentials).

Deploy. The build now starts from the repository instead of the text typed in the console.

## Branch builds versus release builds

In Git mode you choose what to build. The choice decides whether two deployments can differ without a decision.

| Build from | You get | Use it in |
|---|---|---|
| A **branch** | The latest commit, each time you deploy | Development |
| A **release** | Always the same source | Test and production |

Deploying a release means that what runs in production is exactly what was tested.

:::warning[Do not build production from a branch]
A branch build takes whatever the branch holds at the moment of the deployment. Two production
deployments a day apart may differ without anyone having decided it. Point production at a
release.
:::

## Settings preserved across source modes

The properties, variables, files and certificates of [step 3](/tutorial/configure) and
[step 4](/tutorial/trust) are settings of the integration, not part of its source. They stay as
they are when you change the source mode, and they keep differing by environment.

That separation is the point: **the repository holds what the integration does, the settings hold
where it runs.**

Next, [expose the integration](/tutorial/expose).
