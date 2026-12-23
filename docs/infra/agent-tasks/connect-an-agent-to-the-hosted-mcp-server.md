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

The menus, commands and file formats of Claude, ChatGPT, Cursor and VS Code were checked against the
documentation of each client on 23 December 2026. They can change, and the link under each tab leads to
the current version.

<Tabs groupId="ai-client">
<TabItem value="claude-code" label="Claude Code" default>

```sh
claude mcp add --transport http rmia https://platform.rmia.io/mcp
```

Then type `/mcp` in Claude Code, pick `rmia` and sign in from the browser that opens. On a machine
without a browser, such as a host reached over SSH, `claude mcp login rmia` gives the address to
open elsewhere; then paste back the address the browser ends on. `--scope project` writes the server
in the `.mcp.json` of the project instead of your own settings.

[Claude Code: MCP](https://code.claude.com/docs/en/mcp)

</TabItem>
<TabItem value="claude" label="Claude (web and desktop)">

On Free, Pro, Max and Ultra plans, you add the connector to your own account. The Free plan allows one
custom connector.

1. Open the [connectors](https://claude.ai/customize/connectors) of your account.
2. Select **Add**, then **Add custom connector**.
3. Enter `https://platform.rmia.io/mcp` and click **Continue**.
4. Name it `rmia`. For the sign-in, keep the option marked **Detected**, which is OAuth, with
   **Automatic registration (DCR)** (**Register automatically** in some forms of the dialog). The
   platform needs no client id and no secret.
5. Click **Add**, then **Connect** if the connector shows it, and [sign in](#sign-in).

On Team and Enterprise plans, an Owner adds it once for the organization:

1. Go to [**Organization settings > Connectors**](https://claude.ai/admin-settings/connectors).
2. Select **Add** or **Add connector**, then the custom connector, of type **Web**.
3. Enter the same address and the same sign-in option, then click **Add**.
4. Each member opens [their connectors](https://claude.ai/customize/connectors/yours), finds `rmia` and
   clicks **Connect**.

In a conversation, click **+** and turn the connector on under **Connectors**. Claude asks before it
calls a tool. Keep **Always allow** for the tools that only read. On the page of the connector, a tool
you never want called can be set to **Blocked**.

Claude reaches the platform from the infrastructure of Anthropic, on the web as in the desktop
application, so a proxy on your workstation plays no part in this connection.

[Claude: add a connector that isn't in the directory](https://claude.com/docs/connectors/custom/remote-mcp)

</TabItem>
<TabItem value="chatgpt" label="ChatGPT">

The help center of ChatGPT gives custom MCP servers for Business and Enterprise/Edu workspaces, on the
web only. On Business, administrators and owners create them. On Enterprise and Edu, an
administrator grants the permission **Create plugins with MCPs** through the roles.

1. Open **Plugins** in ChatGPT, click **+**, then **Add custom MCP server**.
2. Name it `rmia`. Under **Connection**, enter `https://platform.rmia.io/mcp` as the server URL.
3. Choose **OAuth** as authentication, with Dynamic Client Registration (DCR). The platform needs no
   client id and no secret.
4. Read the risk warning, accept it, then select **Create as a plugin**. ChatGPT lists the tools it
   found.
5. Install the plugin and [sign in](#sign-in).
6. In a new conversation, type `@` and select `rmia`, then write your request.

ChatGPT asks for a confirmation before the tools that change something. Read the business unit, the
environment and the name in the call before you approve it. An administrator publishes the plugin
to the workspace once it has been tested, and chooses there which groups and which tools are allowed.

[ChatGPT: developer mode and MCP connectors](https://help.openai.com/en/articles/12584461-developer-mode-and-mcp-connectors),
[ChatGPT developer mode](https://developers.openai.com/api/docs/guides/developer-mode)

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

The documentation of Cursor now lives under Grok Build, which is also the name its menus carry. The
files keep the name of Cursor.

1. Create `~/.cursor/mcp.json` for all your projects, or `.cursor/mcp.json` in one project to share the
   server with its team:

   ```json
   {
     "mcpServers": {
       "rmia": {
         "url": "https://platform.rmia.io/mcp"
       }
     }
   }
   ```

2. Save the file and restart the application.
3. Open **Customize** in the sidebar, then **MCPs**, and check that `rmia` is there with its toggle on.
4. [Sign in](#sign-in) from the page the application opens. It registers on its own, so the file needs
   neither `headers` nor `auth`.

The agent asks for your approval before it calls an MCP tool, unless the run mode or an allowlist says
otherwise. Click the arrow beside the name of the tool to read its arguments, then choose
**Run tool** or **Skip**.

If the server does not connect, open the Output panel (`Ctrl+Shift+U`, or `Cmd+Shift+U` on macOS) and
select **MCP Logs**, then turn the server off and on in **Customize** > **MCPs**. In an enterprise
workspace, administrators can limit the servers with the MCP allowlist of the dashboard.

[Cursor: MCP](https://docs.grok.com/build/agents-window/mcp),
[MCP integrations](https://docs.grok.com/build/agents-window/help/customization/mcp)

</TabItem>
<TabItem value="vscode" label="VS Code">

Run **MCP: Add Server** from the Command Palette, or declare the server in the `.mcp.json` file at the
root of the workspace:

```json
{ "mcpServers": { "rmia": { "type": "http", "url": "https://platform.rmia.io/mcp" } } }
```

[Connect Visual Studio Code to the Hosted MCP Server](/infra/agent-tasks/connect-visual-studio-code-to-the-hosted-mcp-server)
gives the whole procedure, from the Copilot prerequisites to the troubleshooting.

</TabItem>
</Tabs>

## Sign in

On the first connection a page of `platform.rmia.io` opens in the browser, headed **Connect**
*application* **to RMIA Platform**. It says where the request comes from, be it a site or an application
on this computer. Click **Continue** only if you started it, and **Cancel** otherwise. Next comes the
sign-in with your console account, after which the browser returns to the client. The client then
renews its access by itself.

## Check the result

| Request | Tool called | Expected answer |
|---|---|---|
| "Who am I on RMIA Platform?" | `whoami` | Your e-mail address, the region and your organization, without a business unit or an environment |
| "List my business units." | `bu_list` | The name and the identifier of each business unit |
| "Give the state of the environment sandbox in the business unit PAYMENTS." | `env_status` | The state of the environment, then each service, private link and network policy with its label and its signal, as on the environment page of the console |

Replace `sandbox` and `PAYMENTS` with names of yours.

Between two requests the hosted server keeps no context. An agent that has listed your business
units names the right one, and the environment, in every request without being told.

## Related pages

- [How AI Agents Reach RMIA Platform over MCP](/infra/rmia-mcp-server), with the
  [tools of the server](/infra/rmia-mcp-server#tools-of-the-server)
- [Connect Visual Studio Code to the Hosted MCP Server of RMIA Platform](/infra/agent-tasks/connect-visual-studio-code-to-the-hosted-mcp-server)
- [Run the Local MCP Server of the rmia CLI in an AI Client](/infra/agent-tasks/serve-rmia-commands-to-a-local-agent)
