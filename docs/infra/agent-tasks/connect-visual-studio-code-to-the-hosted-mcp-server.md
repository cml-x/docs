---
title: Connect Visual Studio Code to the Hosted MCP Server of RMIA Platform
sidebar_label: Connect Visual Studio Code to the Hosted MCP Server
description: Add the hosted MCP server of RMIA Platform to GitHub Copilot in Visual Studio Code, sign in, check the state of an environment and deploy a route of the open folder.
sidebar_position: 1.5
---

Add the hosted MCP server of RMIA Platform to GitHub Copilot in Visual Studio Code, so that the agent
of the editor reads and deploys integrations with your rights. The server answers at
`https://platform.rmia.io/mcp` and nothing is installed on the workstation.

:::info[Checked on 23 December 2026]
The menus and file formats below follow the documentation of VS Code dated 15 December 2026. They
change often. The links at the end of the page lead to the current version.
:::

## Prerequisites

- Visual Studio Code, signed in to GitHub Copilot with **Sign In** in its title bar. An eligible
  account without a paid plan is enrolled in Copilot Free, which has a monthly allowance.
- With Copilot Business or Copilot Enterprise, the policy **MCP servers in Copilot** set to
  **Enabled** by an administrator. It is disabled by default, and an allowlist can limit the servers
  further.
- An account on RMIA Platform, with rights on the business units the agent will work in.
- A local folder open in VS Code.

## Add the server from the Command Palette

1. In the Chat view, select **Copilot** in the **Session Target** dropdown.
2. Open the Command Palette, run **Chat: Open Customizations** and select **MCP Servers**.
3. In the **User** group, select **Add Server** (**+**). The command **MCP: Add Server** starts the
   same guided flow.
4. Choose **HTTP (HTTP or Server-Sent Events)** and enter `https://platform.rmia.io/mcp`.
5. Enter `rmia` as the server ID.
6. Select **Global**, then **Copilot Global**, which makes the server available in all your workspaces.
7. Accept the trust request after checking the address, when VS Code shows one.

## Add the server from a file

Use a file to share the server with everyone who opens a repository. Create `.mcp.json` at the root of
the workspace and commit it; it holds no secret, since each person signs in with their own account.

```json title=".mcp.json"
{
  "mcpServers": {
    "rmia": {
      "type": "http",
      "url": "https://platform.rmia.io/mcp"
    }
  }
}
```

The same content in `~/.copilot/mcp-config.json` declares the server for you alone, in every workspace.

`.vscode/mcp.json` has another format, with `servers` as its top-level key:

```json title=".vscode/mcp.json"
{
  "servers": {
    "rmia": {
      "type": "http",
      "url": "https://platform.rmia.io/mcp"
    }
  }
}
```

It belongs to the **Local** harness, which VS Code has deprecated and plans to remove in February
2027. Copilot sessions do not read this file directly, so write new configurations in `.mcp.json`.

## Sign in

1. Run **MCP: List Servers**, select `rmia`, then **Start Server**. Choose **Authenticate** when the
   menu offers it.
2. The browser opens a page of `platform.rmia.io` headed **Connect** *application* **to RMIA Platform**.
   Check that the address is the one of the platform, that the application named is yours, and that
   the page says the request comes from where you started it.
3. Click **Continue**, then sign in with your console account. **Cancel** refuses the request.
4. The browser returns to VS Code.

## Check the connection

Type these three requests in the chat, in order. Expand the tool call in each answer to see that it
came from the server.

| Request | Tool called | Expected answer |
|---|---|---|
| "Who am I on RMIA Platform?" | `whoami` | Your e-mail address, the region and your organization. No business unit and no environment, because the hosted server keeps no context |
| "List my business units." | `bu_list` | The name and the identifier of each business unit of your organization |
| "Give the state of the environment sandbox in the business unit PAYMENTS." | `env_status` | The state of the environment, then one line per service, private link and network policy, with a label and a signal, such as `Ready` and green |

Replace `sandbox` and `PAYMENTS` with names of yours; an environment is found by its alias or its
name. If the alias does not exist, the answer lists the environments of the business unit.

## Requests for daily work

Name the business unit and the environment in every request.

**Deploy a route of the open folder.**

```text
Create the integration orders-poll in the environment sandbox of PAYMENTS from the file
routes/orders.camel.yaml, deploy it and tell me when it runs.
```

The agent reads the file and calls `resource_create` with the kind `integration` and the text of the
route, then `resource_apply` and `resource_status`. Creating a name already taken is refused; ask it
to change the integration instead, which goes through `resource_set`.

**Read why an integration fails.**

```text
The integration orders-poll in sandbox of PAYMENTS is red. Show its state, the problems reported and
the last step of its deployment. Change nothing.
```

The agent calls `resource_status`, then `app_workflow` for the steps of the deployment. Both only read.

**Take down a demonstration.**

```text
Undeploy the integration orders-demo from sandbox of PAYMENTS and keep its settings. Ask me first.
```

The agent calls `resource_recycle`, which stops what the integration runs and keeps its settings. The
tool is marked as destructive, and the instructions of the server tell the agent to ask before what
takes something down. When Copilot shows an approval, read the business unit, the environment and
the name in the call, then choose **Allow Once** or **Skip**.

Deleting is a further step. `resource_delete` is refused while the integration is still deployed, and
it needs an explicit confirmation that the agent has to ask you for.

## Troubleshooting

| Symptom | Check |
|---|---|
| `rmia` is not in **MCP: List Servers** | The name and place of the file, and its top-level key: `mcpServers` in `.mcp.json`, `servers` in `.vscode/mcp.json`. The **Session Target** has to be the harness that reads the file |
| The server does not start in an untrusted folder | A server declared in the workspace follows Workspace Trust, and Restricted Mode keeps it stopped |
| The connection or the sign-in is refused | Run **MCP: List Servers**, select `rmia`, then **Show Output**. Check the address, and that a proxy lets `platform.rmia.io` through. A sign-in page left open too long expires; start again with **Authenticate** |
| The server is blocked by the organization | Ask your GitHub administrator to enable **MCP servers in Copilot**, and to add `https://platform.rmia.io/mcp` to the allowlist if there is one. A local file cannot override the restriction |
| The server runs and its tools are not offered | In **Chat: Open Customizations**, open **Tools** and select those of `rmia`. In the **Local** harness, choose **Agent**, then **Configure Tools** |
| "Cannot have more than 128 tools per request", in the **Local** harness | Deselect the tools or servers you do not need in **Configure Tools** |
| The answer looks plausible and shows no tool call | The agent answered without the server. Ask again and name it: "with the rmia server" |
| A request is refused by the platform | Your account has no right on that business unit or that action. Compare with what the console lets you do |

## Behavior and limits

- The agent acts with your rights and sees what you see in the console.
- The hosted server keeps no context between two requests, so the business unit and the environment
  are named each time.
- Values of configurations are never given to the agent.
- A deployment that takes longer than the wait of a tool goes on after the answer. Ask for the state
  again.

## Related pages

- [How AI Agents Reach RMIA Platform over MCP](/infra/rmia-mcp-server), with the
  [tools of the server](/infra/rmia-mcp-server#tools-of-the-server)
- [Add the Hosted MCP Server of RMIA Platform to an AI Client](/infra/agent-tasks/connect-an-agent-to-the-hosted-mcp-server)
- [VS Code: add and use MCP servers](https://code.visualstudio.com/docs/copilot/customization/mcp-servers),
  [manage MCP servers](https://code.visualstudio.com/docs/agents/run/manage-mcp-servers),
  [MCP configuration reference](https://code.visualstudio.com/docs/agents/reference/mcp-configuration)
- [GitHub: MCP server access in an organization](https://docs.github.com/en/copilot/how-tos/administer-copilot/manage-mcp-usage/configure-mcp-server-access)
