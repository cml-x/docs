---
title: Add the Hosted MCP Server of RMIA Platform to an AI Client
description: Add the hosted MCP server of RMIA Platform to an AI agent, sign in with your console account and check that it reads your business units.
sidebar_position: 1
---

import Tabs from '@theme/Tabs';
import TabItem from '@theme/TabItem';

Add the hosted MCP server of RMIA Platform to an AI client, sign in with your console account, and
check that the agent reads your business units. Nothing is installed on your machine: the client
talks to `https://platform.rmia.io/mcp` and the agent acts with your rights.

## Use cases

- Let an agent read the state of your environments and explain why a service is not ready.
- Let an agent create, change and deploy integrations, API objects and messaging objects, with you
  confirming what it takes down or deletes.
- Give an agent that runs outside your workstation access to the platform without a command line.

## Prerequisites

- An account on the platform, the one you sign in to the console with, and rights on the business
  units the agent will work in.
- One of the clients below. The client registers with the server on its own, so there is no client
  id, secret or key to enter.

## Add the server to the client

The procedures follow the documentation of each client; its menus and plans can change, and the
link under each tab leads to the current version.

<Tabs groupId="ai-client">
<TabItem value="claude-code" label="Claude Code" default>

```sh
claude mcp add --transport http rmia https://platform.rmia.io/mcp
```

Then type `/mcp` in Claude Code, pick `rmia` and sign in from the browser that opens. On a machine
without a browser, such as a host reached over SSH, `claude mcp login rmia` gives the address to
open elsewhere; then paste back the address the browser ends on. `--scope project` writes the server in the `.mcp.json` of the project instead of
your own settings.

[Claude Code: MCP](https://code.claude.com/docs/en/mcp)

</TabItem>
<TabItem value="claude" label="Claude (web and desktop)">

On Pro and Max plans:

1. Open the connectors of your account, at `claude.ai/customize/connectors`.
2. Choose **Add**, then **Add custom connector**.
3. Enter `https://platform.rmia.io/mcp` and continue.
4. Choose OAuth to sign in, with **Automatic registration (DCR)**, then **Add**.

On Team and Enterprise plans, an owner adds it once for the organization, from **Organization
settings** > **Connectors**: **Add**, then **Custom** and **Web**, with the same address. Each member
then chooses **Connect**.

The connector belongs to the account, which is why the desktop application has it too.

[Claude: custom connectors using remote MCP](https://support.claude.com/en/articles/11175166-getting-started-with-custom-connectors-using-remote-mcp)

</TabItem>
<TabItem value="chatgpt" label="ChatGPT">

Custom MCP servers are available on ChatGPT Business and Enterprise/Edu, on the web. On Business,
only administrators and owners create them. On Enterprise and Edu, an administrator grants the
permission **Create plugins with MCPs** through the roles.

1. Open the plugins of ChatGPT and choose **+**, then **Add custom MCP server**.
2. Give it a name and the endpoint `https://platform.rmia.io/mcp`.
3. Choose OAuth as authentication, read the warning, then **Create as a plugin**.

[ChatGPT: developer mode and MCP connectors](https://help.openai.com/en/articles/12584461-developer-mode-apps-and-full-mcp-connectors-in-chatgpt)

</TabItem>
<TabItem value="codex" label="Codex">

```sh
codex mcp add rmia --url https://platform.rmia.io/mcp
```

The command writes the server in `~/.codex/config.toml`, shared by the Codex CLI, its IDE extension
and its desktop application. Its documentation shows this form with a client id only. The platform
needs none, but whether Codex registers on its own has not been checked; its documentation
describes the sign-in.

[Codex: MCP](https://learn.chatgpt.com/docs/extend/mcp?surface=cli)

</TabItem>
<TabItem value="cursor" label="Cursor">

Cursor, whose documentation now lives under Grok Build, reads the servers from
`~/.cursor/mcp.json` for all your projects, or from `.cursor/mcp.json` in one project:

```json
{ "mcpServers": { "rmia": { "url": "https://platform.rmia.io/mcp" } } }
```

The sign-in page of the platform opens the first time the server is used.

[Cursor: MCP](https://docs.grok.com/build/agents-window/mcp)

</TabItem>
<TabItem value="vscode" label="VS Code">

Add the server to the `.mcp.json` file at the root of the workspace, or to
`~/.copilot/mcp-config.json` for all your workspaces:

```json
{ "mcpServers": { "rmia": { "type": "http", "url": "https://platform.rmia.io/mcp" } } }
```

The command **MCP: Add Server** of the Command Palette writes the same entry from a form. VS Code
opens the browser to sign in on the first connection. Your organization may restrict which MCP
servers Copilot can use.

[VS Code: MCP configuration](https://code.visualstudio.com/docs/agents/reference/mcp-configuration)

</TabItem>
</Tabs>

## Sign in

On the first connection a page of the platform opens in the browser. It names the client, and
where the request comes from, be it a site or an application on this computer. Continue only if
you started it. Next comes the sign-in with your console account, after which the browser returns to
the client. No second sign-in is needed later, since the client renews its access by itself.

## Check the result

1. Ask the agent who it acts as: your user and your organization come back.
2. Have it list your business units, then the environments of one of them.
3. Pick an environment you know and ask for its state. Each service is listed with its signal,
   exactly as on the environment page of the console.

Between two requests the hosted server keeps no context. An agent that has listed your business
units names the right one, and the environment, in every request without being told.

## Related pages

- [How AI Agents Reach RMIA Platform over MCP](/infra/rmia-mcp-server)
- [Run the Local MCP Server of the rmia CLI in an AI Client](/infra/agent-tasks/serve-rmia-commands-to-a-local-agent)
