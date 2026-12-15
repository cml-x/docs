---
title: Serve rmia Commands to a Local Agent over MCP
sidebar_position: 2
---

Let an AI agent of your workstation call the commands of the rmia CLI as MCP tools. Its
application starts `rmia mcp serve`, which talks over the standard input and output and acts with
the session of `rmia login`, in the business unit and the environment you chose in a terminal.

## Use cases

- Give an agent that has no shell, or that should not get one, the commands of the platform.
- Keep an agent on the same business unit and environment as your terminal, without repeating
  them on every call.
- Run several agents on one machine, each in its own business unit.

## Prerequisites

- The rmia CLI installed and signed in, as [Install the rmia CLI and Sign In](/infra/tasks/install-the-rmia-cli) explains.
- An application of an agent that starts MCP servers as local commands (stdio).

## Procedure

1. Choose the business unit and the environment the agent works in by default.

   ```sh
   rmia set-bu payments
   rmia set-env staging
   ```

   Skip this step if the agent will give `business_unit` and `env` on each call.

2. Add the server to the MCP settings of the application. Most applications read a block of this
   form:

   ```json
   { "mcpServers": { "rmia": { "command": "rmia", "args": ["mcp", "serve"] } } }
   ```

   `rmia` must be on the `PATH` the application sees. Otherwise give the full path of the binary
   in `command`.

3. Restart the application, or reload its MCP servers, so that it starts `rmia mcp serve` and reads
   the list of tools.

4. Ask the agent where it acts. It calls `whoami`, which answers with your user, your organization,
   and the business unit and environment recorded on the machine.

## Check the result

Ask the agent for the state of the environment. It calls `env_status` without arguments and
answers with what `rmia env status` prints in your terminal.

## Change the context

`rmia set-bu` and `rmia set-env` give the default context. Run them in a terminal: the server
reads the session and the context again on every call, so the next call of the agent acts in the
new business unit or environment. A `rmia login` taken in a terminal counts from the next call in
the same way.

`business_unit` and `env`, given on a call, replace the default for that call only. That is how an
agent works in another business unit than your terminal without changing it for you.

## Run several agents on one machine

Agents that share the machine also share `~/.rmia`, and so the default context. Two ways keep them
apart:

- Each agent gives `business_unit` and `env` on each call, and nobody runs `set-bu` or `set-env`
  for it.
- Each agent gets its own folder with the environment variable `RMIA_HOME`, set in the `env` of its
  server in the MCP settings. That folder has its own session, signed in with
  `RMIA_HOME=<folder> rmia login`, and its own context.

## Behavior and limits

- After an upgrade of rmia, restart the MCP servers of the application. A server already started
  keeps running the version it was started with.
- `rmia login`, `set-bu` and `set-env` are not tools: the agent cannot sign in or change the
  default context. Neither can it reach a server over SSH, write the files of a project on the
  machine, or read the values of a configuration.
  [How the MCP Server of RMIA Platform Serves Agents](/infra/rmia-mcp-server) lists what is left out.
- The tools that take something down or delete it are marked as destructive, for the application
  to ask you first.
- An agent with a shell can also run `rmia` directly.
  [Give an Agent with a Shell the rmia Skill](/infra/agent-tasks/give-a-shell-agent-the-rmia-skill)
  explains how.

## Related pages

- [How the MCP Server of RMIA Platform Serves Agents](/infra/rmia-mcp-server)
- [Connect an AI Agent to the Hosted MCP Server](/infra/agent-tasks/connect-an-agent-to-the-hosted-mcp-server)
- [rmia CLI Reference](/infra/rmia-cli)
