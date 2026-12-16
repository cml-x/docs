---
title: How AI Agents Reach RMIA Platform over MCP
description: "How AI agents reach RMIA Platform through MCP: a hosted server and the rmia CLI as a local server, the tools they offer and what they refuse."
sidebar_position: 5.5
---

AI agents reach RMIA Platform through the Model Context Protocol (MCP), which their client uses to
find tools and call them. Each tool is a command of the rmia CLI. An agent therefore reads and
changes what a person handles in a terminal or in the console, from environments and their services
to integrations, APIs, messaging objects, configurations and projects.

## Two ways to connect

The tools are the same on both, except those that reach your own servers over SSH, which only the
local server offers.

At `https://platform.rmia.io/mcp` answers the **hosted server**. Your client registers with it on
its own and you sign in in the browser with your console account, with nothing to install. Choose it
for a client that runs in a browser or in the cloud, or if you do not use a terminal. It keeps no
context between two requests. So each time, the agent names the business unit, and the environment
when it acts in one.

On your workstation, the **local server** is the rmia CLI itself, started by the client with
`rmia mcp serve`. It takes the session of `rmia login` along with the business unit and environment
of `rmia set-bu` and `rmia set-env`. An agent working next to you on the same machine thus starts
where your terminal is.

[Add the Hosted MCP Server of RMIA Platform to an AI Client](/infra/agent-tasks/connect-an-agent-to-the-hosted-mcp-server)
and [Run the Local MCP Server of the rmia CLI in an AI Client](/infra/agent-tasks/serve-rmia-commands-to-a-local-agent)
give the steps for each client.

## The agent acts with your rights

Both servers call the API of the platform as the person who signed in, exactly like the console.
An agent sees that person's organization and business units, nothing more, and whatever the person
may not do is refused to it too.

Objects it creates show in the console under their own names. You pick up where it stopped.

## A change is written, then applied

In the console, a change to an environment is written first and reaches the cluster once applied.
Agents work the same way. Several changes can be prepared and deployed together, and an agent may
wait for a deployment to settle before it answers. Its report uses the labels and colored signals
of the console, which makes it easy to check.

## Taking down and deleting stay under your control

Tools that take something down or delete it are marked as destructive, so your client can ask you
before calling them. Deleting also needs an explicit confirmation. An object still deployed cannot be deleted at all;
the platform answers with a refusal that names the environment it runs in:

```text
the platform answered 409: <application> is deployed in <environment>. Recycle it from all environments first
```

Taking it down first is a second step you see go by.

## What an agent cannot do

Signing in and choosing the context, writing the files of a project on a machine, publishing a release, searching the catalog of the integration editor, and reading or
setting the values of configurations are not served to agents. They stay with a person in a terminal, or with an agent that has a shell and the
[rmia skill](/infra/agent-tasks/give-a-shell-agent-the-rmia-skill).

The commands that reach your servers over SSH (`rmia remote`: install k3s, add a server, install a
private link, run `kubectl` on a server) and the registration of a cluster from a kubeconfig of
your workstation are served by the local server only. The hosted server never reaches a machine of
yours. Accepting the key of a server seen for the first time stays with a person, in a terminal.

## Related pages

- [rmia CLI Command Reference](/infra/rmia-cli)
- [Deploy a First Integration with the rmia CLI](/infra/cli-tutorial/deploy-a-first-integration-with-the-rmia-cli)
