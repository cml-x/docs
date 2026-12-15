---
title: Deploy a First Integration with the rmia CLI
description: Install the rmia CLI, sign in and deploy a first integration on RMIA Platform with three commands, then follow its state and remove it.
sidebar_position: 2
---

import Tabs from '@theme/Tabs';
import TabItem from '@theme/TabItem';

In this tutorial you install the rmia CLI on your workstation, sign in, and deploy a small
integration in an environment of yours with three commands. You then read its state as the
console shows it, and remove it so that the environment is left as you found it.

The integration is a Camel route that starts from a timer and writes a greeting in its log at each
tick. It needs no other system, which keeps the attention on the commands.

## What you need

- An account on the platform, the one you sign in to the console with.
- A business unit with an environment where Integration Engine is active. The environment page of
  the console shows its services and their state.
- Linux or macOS with `curl`, or Windows with PowerShell.

## Install the rmia CLI

Run the line of your system in a terminal.

<Tabs groupId="os">
<TabItem value="unix" label="Linux and macOS" default>

```sh
curl -sfL https://github.com/cml-x/rmia-cli/releases/latest/download/install.sh | sh
```

</TabItem>
<TabItem value="powershell" label="Windows (PowerShell)">

```powershell
irm https://github.com/cml-x/rmia-cli/releases/latest/download/install.ps1 | iex
```

</TabItem>
</Tabs>

The script ends with `rmia <version> installed in <folder>`. If the next command answers that
`rmia` is not found, open a new terminal.

## Sign in

```sh
rmia login
```

Your browser opens the sign-in page of the platform, the same as for the console. Once you are
signed in, go back to the terminal. When your organization has several business units, or a
business unit has several environments, `rmia` lists them: pick the environment where Integration
Engine is active.

Check where the next commands will act:

```sh
rmia whoami
```

The last two lines name the business unit and the environment. Every command that follows acts
there.

## Write a route

```sh
rmia route init
```

This writes `routes.yaml` in the current folder. Open it: the route starts from a timer, sets the
body of each message to a greeting and logs it. Nothing has been sent to the platform yet.

## Create and deploy the integration

```sh
rmia integration create hello --routes routes.yaml --apply --wait 5m
```

`create` registers the integration `hello` with the route of the file, `--apply` deploys it in the
environment, and `--wait` follows the deployment until it settles, for at most five minutes. The
last line printed is the state of the integration.

Open the integrations of the environment in the console: `hello` is there, under the same name.

## Read its state

```sh
rmia integration status hello
```

The command shows what the detail page of the console shows: the state with its signal, then the
components, the instances and the problems if there are any. A green signal and the label
`Running` mean the route runs. A blue signal means the deployment is still under way; run the
command again a little later.

## Change it

Open `routes.yaml` and change the greeting, or the period of the timer in its `uri`. A change is
written first and reaches the environment only when you apply it:

```sh
rmia integration set hello --routes routes.yaml
rmia integration apply hello --wait 5m
rmia integration status hello
```

`set` records the new route without deploying it; until `apply`, the integration keeps running the
previous one. `apply` deploys a new revision, and `status` shows it once the deployment has settled.

## Remove the integration

An integration still deployed cannot be deleted, so take it down first, then delete it.

```sh
rmia integration recycle hello
rmia integration delete hello --yes
```

`recycle` undeploys it from the environment. `delete` removes it with its settings, and `--yes`
confirms a deletion that cannot be undone. `routes.yaml` stays on your workstation for a next try.

## What you did

You installed the rmia CLI, signed in, and took a route from a file to an integration running in an
environment, then removed it. The same objects are in the console, and each command has a help
that says what it needs, what it writes and what comes next: `rmia integration --help` is a good
place to continue.

## Next steps

- [Install the rmia CLI and Sign In](/infra/tasks/install-the-rmia-cli), for regions, a given
  version and sign-in without a browser.
- [Create a Project from a Template and Fetch Its Files](/infra/cli-tasks/create-and-fetch-a-project),
  for integrations kept in a project rather than in a file.
- [rmia CLI Command Reference](/infra/rmia-cli)
