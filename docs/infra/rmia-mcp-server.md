---
title: How the MCP Server of RMIA Platform Serves Agents
sidebar_position: 5.5
---

An AI agent reaches RMIA Platform through the Model Context Protocol (MCP), the protocol its
application uses to discover tools and call them. The platform offers the same tools in two ways.
The hosted server answers at `https://platform.rmia.io/mcp` for agents that cannot start a command
on a machine. The local server is the rmia CLI itself, started by the agent's application with
`rmia mcp serve`.

Each of them acts through the API of the platform with the rights of the person who signed in,
as the console does. What an agent creates shows in the console under the same names, and what the
person may not do, the agent may not do either.

## Choosing the hosted or the local server

| | Hosted server | Local server |
|---|---|---|
| Address | `https://platform.rmia.io/mcp`, over Streamable HTTP | `rmia mcp serve`, over the standard input and output |
| Sign-in | The person signs in with the console when the application first connects | The session of `rmia login`, taken in a terminal |
| Business unit and environment | Given on every call | Those of `rmia set-bu` and `rmia set-env` by default, or given on a call |
| What to install | Nothing | The rmia CLI on the machine of the agent |

The tools are the same on both.

The hosted server suits an application that runs elsewhere than on a workstation, or a person who
does not want to install anything. The local server suits an agent that already works on a
workstation where the rmia CLI is signed in, and keeps the agent on the same context as the
person's terminal.

[Connect an AI Agent to the Hosted MCP Server](/infra/agent-tasks/connect-an-agent-to-the-hosted-mcp-server)
and [Serve rmia Commands to a Local Agent over MCP](/infra/agent-tasks/serve-rmia-commands-to-a-local-agent)
give the steps.

## One tool for one command

Each tool is a command of the rmia CLI, named after its path, so `service_status` is
`rmia service status` and `env_list` is `rmia env list`. Its description is the help of the command,
its arguments are those of the command, and it answers what the command prints with `-o json`. The
[rmia CLI Reference](/infra/rmia-cli) therefore also describes the tools.

Integrations, integration groups, the objects of API Manager and those of RMIA Event Streams share
their commands, so they share their tools. `resource_list`, `resource_create`, `resource_set`,
`resource_apply`, `resource_status`, `resource_recycle` and `resource_delete` take a `kind`.

| Kind | Object |
|---|---|
| `integration`, `integration-group` | Camel routes run by RMIA Integration Engine, and integrations deployed together |
| `api-gateway`, `api-upstream`, `api-instance`, `api-auth-gateway`, `api-group` | The objects of API Manager |
| `stream-cluster`, `stream-user`, `stream-topic` | The objects of RMIA Event Streams, refused while the service is not active in the environment |

Answers name the tool to call next with its arguments, for instance
`Deploy them with: resource_apply (kind integration, name orders)`.

Groups are the exception to `resource_set`. An integration group or an API group is created,
applied, read, taken down and deleted with these tools, but its settings do not go through
`resource_set`.

## Business unit and environment on each call

The hosted server keeps no session of its own, no business unit and no environment between two
calls. An agent gives `business_unit`, the id of the business unit, on every call, and `env`,
the name or the alias of an environment, on every call that acts in one. Two tools find what to
give. `bu_list` lists the business units of the organization and `env_list` the environments of
one of them. Asked who it acts as, `whoami` names the user and reminds the agent to give both:

```text
Business unit  none, give business_unit on each call
Environment    none, give env on each call
```

On a workstation, `rmia mcp serve` reads the business unit and the environment that
`rmia set-bu` and `rmia set-env` recorded on the machine. `business_unit` and `env` replace them for one call, which is what an
agent should do when it works in another business unit than the person's terminal.

## Writing, then applying

A change is written first and reaches the cluster when it is applied, as in the console. Writing
goes through `service_set`, `capacity_enable` and `resource_set`, deploying through
`service_apply`, `link_apply`, `policy_apply` and `resource_apply`. Given `apply`,
`resource_create` does both in one call.

With `wait`, an apply follows the deployment until it settles and answers with the state; with
`force`, it starts even while another deployment is under way. Nothing refuses an apply because
nothing changed.

## States and signals

Each state carries a label and a signal, with the colours of the console.

| Signal | Meaning |
|---|---|
| green | Ready, or Running |
| orange | Not ready; a reason comes with it |
| red | Failed; the message of the failed step comes with it |
| blue | Being prepared or being deployed |
| gray | Not deployed or not activated. In `service_list`, a service being deployed is also gray |

## Removing and deleting

A tool that takes something down or deletes it, such as `resource_recycle` or `resource_delete`,
is marked as destructive. The application of the agent reads that mark and can ask the person
before the call; the platform itself asks nothing.

Two more checks guard a deletion. The tool refuses to run without `yes`, which stands for the
confirmation of the person:

```text
deleting integration orders cannot be undone and is not confirmed: yes (yes: true for an agent) stands for the confirmation of the user
```

An object still deployed in an environment cannot be deleted either. Take it down with
`resource_recycle` first.

```text
the platform answered 409: <application> is deployed in <environment>. Recycle it from all environments first
```

## What never goes through an agent

Some commands of the rmia CLI are not tools, on either server.

- Signing in and choosing the context, with `rmia login`, `rmia set-bu` and `rmia set-env`. Those
  stay with the person.
- `rmia install`, `rmia create cluster` and `rmia add node`, which reach a server over SSH.
- `rmia project init`, `fetch` and `push`, which work on the files of a project on the machine.
  On the platform side, `project_create` makes the project without writing its files, and
  `route_init` returns the text of a route without writing it.
- `rmia project release`, `releases` and `catalog`. Publishing a release and reading the catalog
  of the integration editor stay in the terminal, or with an agent that has a shell.
- `rmia secret reveal`, `create` and `set`. The values of a configuration do not pass through an
  agent, which can still list the configurations, read the templates and distribute them.
