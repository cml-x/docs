---
title: Connect an AI Agent to the Hosted MCP Server
sidebar_position: 1
---

Add the hosted MCP server of RMIA Platform to the application of an AI agent, sign in with your
console account, and check that the agent reads your business units. Nothing is installed on your
machine, since the application talks to `https://platform.rmia.io/mcp` and acts with your rights.

## Use cases

- Let an agent read the state of your environments and explain why a service is not ready.
- Let an agent create, change and deploy integrations, API objects and messaging objects in an
  environment, with you confirming what it takes down or deletes.
- Give an agent that runs outside your workstation, such as a hosted assistant, access to the
  platform without a command line.

## Prerequisites

- An account on the platform, the one you sign in to the console with, and rights on the business
  units the agent will work in.
- An application of an agent that accepts a remote MCP server by its address (Streamable HTTP) and
  signs in with OAuth. Most applications call this adding a connector or a remote server.

## Procedure

1. Open `https://platform.rmia.io/mcp` in a browser if you want to check the address first. The
   page shows the address to add to an application and a link to the console.

2. In the application of the agent, add a remote MCP server with this address:

   ```text
   https://platform.rmia.io/mcp
   ```

   No token or key is asked. The application discovers on its own where to sign in, registers
   with the server and opens a page of the platform.

3. Read the page that opens. It names the application and where the request comes from, either a
   site by its host or an application on this computer. Continue if you started the request;
   cancel otherwise.

4. Sign in with your console account. The sign-in page is the one of the console. The browser
   then goes back to the application, which keeps the session and renews it on its own.

5. Ask the agent who it acts as. It calls `whoami`, which answers with your user, the region and
   your organization:

   ```text
   User           ada@example.com
   Region         default (https://platform.rmia.io)
   Organization   example (100000000000000001)
   Business unit  none, give business_unit on each call
   Environment    none, give env on each call
   ```

6. Ask it to list your business units, then the environments of one of them. It calls `bu_list`,
   then `env_list` with `business_unit`. From then on it gives `business_unit` on every call, and
   `env` on every call that acts in an environment.

## Check the result

Ask the agent for the state of an environment you know. It calls `env_status` with
`business_unit` and `env`, and answers with the state of the environment and of each of its
services, with the signals of the console. The same environment, opened in the console, shows the
same states.

## Behavior and limits

- The server keeps nothing between two calls, so every call that works in a business unit carries
  `business_unit`, even right after another one did.
- Your rights are those of the console, and the agent can do nothing you cannot.
- The tools that take something down or delete it are marked as destructive. Whether the
  application asks you before such a call depends on the application and on its settings.
- Signing in, the commands over SSH, the files of a project on a machine and the values of
  configurations stay out of reach of the agent.
  [How the MCP Server of RMIA Platform Serves Agents](/infra/rmia-mcp-server) lists them.

## Related pages

- [How the MCP Server of RMIA Platform Serves Agents](/infra/rmia-mcp-server)
- [Serve rmia Commands to a Local Agent over MCP](/infra/agent-tasks/serve-rmia-commands-to-a-local-agent)
- [rmia CLI Reference](/infra/rmia-cli)
