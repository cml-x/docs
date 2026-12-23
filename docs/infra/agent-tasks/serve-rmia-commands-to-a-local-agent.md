---
title: Run the Local MCP Server of the rmia CLI in an AI Client
description: Let an AI agent on your workstation call the commands of the rmia CLI as MCP tools, with the session of rmia login.
sidebar_position: 2
---

import Tabs from '@theme/Tabs';
import TabItem from '@theme/TabItem';

Let an AI client of your workstation start `rmia mcp serve`, the MCP server built into the rmia CLI.
The agent then acts with the session of `rmia login`, in the business unit and the environment you
chose in a terminal, without signing in again.

## Use cases

- Give an agent that has no shell, or that should not get one, the commands of the platform.
- Keep an agent on the same business unit and environment as your terminal.
- Run several agents on one machine, each in its own business unit.

## Prerequisites

- The rmia CLI installed and signed in, as [Install the rmia CLI and Sign In](/infra/tasks/install-the-rmia-cli)
  explains.
- `rmia` on the `PATH` the client sees. Otherwise give the full path of the binary instead of `rmia`
  in the commands and files below.
- One of the clients below. ChatGPT is not among them: it connects to remote servers only, and
  [Add the Hosted MCP Server of RMIA Platform to an AI Client](/infra/agent-tasks/connect-an-agent-to-the-hosted-mcp-server)
  covers it.

## Choose the default context

An agent works in the business unit and the environment recorded on the machine.

```sh
rmia set-bu payments
rmia set-env staging
```

Skip this step if the agent will name them in each request.

## Add the server to the client

<Tabs groupId="ai-client">
<TabItem value="claude-code" label="Claude Code" default>

```sh
claude mcp add --transport stdio rmia -- rmia mcp serve
```

`--scope project` writes the server in the `.mcp.json` of the project instead of your own settings.
`claude mcp list` shows whether it started.

[Claude Code: MCP](https://code.claude.com/docs/en/mcp)

</TabItem>
<TabItem value="claude-desktop" label="Claude Desktop">

Claude Desktop starts local servers from its configuration file. The Model Context Protocol
documentation gives where that file is on each system and how to open it from the application; add
this entry to it, then restart Claude Desktop:

```json
{ "mcpServers": { "rmia": { "command": "rmia", "args": ["mcp", "serve"] } } }
```

[MCP: connect to local servers](https://modelcontextprotocol.io/docs/develop/connect-local-servers)

</TabItem>
<TabItem value="codex" label="Codex">

```sh
codex mcp add rmia -- rmia mcp serve
```

The command writes the server in `~/.codex/config.toml`, which the Codex CLI, its IDE extension and
its desktop application share:

```toml
[mcp_servers.rmia]
command = "rmia"
args = ["mcp", "serve"]
```

[Codex: MCP](https://learn.chatgpt.com/docs/extend/mcp?surface=cli)

</TabItem>
<TabItem value="cursor" label="Cursor">

Cursor, whose documentation now lives under Grok Build, reads its servers from `~/.cursor/mcp.json`
for all your projects, or from `.cursor/mcp.json` in one project:

```json
{ "mcpServers": { "rmia": { "command": "rmia", "args": ["mcp", "serve"] } } }
```

[Cursor: MCP](https://docs.grok.com/build/agents-window/mcp)

</TabItem>
<TabItem value="vscode" label="VS Code">

```sh
code --add-mcp '{"name":"rmia","type":"stdio","command":"rmia","args":["mcp","serve"]}'
```

The command adds the server to your user profile. **MCP: Add Server** in the Command Palette, with
**Command (stdio)**, does the same from a form.

[VS Code: MCP configuration](https://code.visualstudio.com/docs/agents/reference/mcp-configuration)

</TabItem>
</Tabs>

## Check the result

Ask the agent where it acts. It answers with your user, your organization, and the business unit
and environment recorded on the machine. Then ask it for the state of that environment: the answer
is what `rmia env status` prints in your terminal.

## Change the context

Run `rmia set-bu` or `rmia set-env` in a terminal. The server reads the session and the context
again on each request, so the next request of the agent acts in the new business unit or
environment, and a new `rmia login` counts from the next request too.

An agent can also name another business unit or environment in one request. The default stays as it
was, for you and for the next request.

## Run several agents on one machine

Agents that share the machine share `~/.rmia`, and so the default context. To keep them apart,
either have each agent name its business unit and environment in every request, or give each its
own folder with the environment variable `RMIA_HOME`, set in the entry of its server. That folder
holds its own session, signed in with `RMIA_HOME=<folder> rmia login`, and its own context.

## Behavior and limits

- After an upgrade of rmia, restart the MCP servers of the client: a server already started keeps
  the version it was started with.
- The agent cannot sign in, change the default context or read the values of a configuration. Those
  stay in the terminal. It reads and writes the files of a project in its repository, without a copy
  on your machine.
- The agent can reach your servers over SSH through the commands of `rmia remote`, on the current
  server or on the one it names. A server not yet in `~/.ssh/known_hosts` is refused: check its key
  and accept it in a terminal with `--accept-new-host`.
- An agent with a shell can also run `rmia` directly.
  [Give an Agent with a Shell the rmia Skill](/infra/agent-tasks/give-a-shell-agent-the-rmia-skill)
  explains how.

## Related pages

- [How AI Agents Reach RMIA Platform over MCP](/infra/rmia-mcp-server)
- [Add the Hosted MCP Server of RMIA Platform to an AI Client](/infra/agent-tasks/connect-an-agent-to-the-hosted-mcp-server)
- [rmia CLI Command Reference](/infra/rmia-cli)
