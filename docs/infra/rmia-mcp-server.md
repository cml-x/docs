---
title: How AI Agents Reach RMIA Platform over MCP
description: "How AI agents reach RMIA Platform through MCP: a hosted server and the rmia CLI as a local server, the tools they offer and what they refuse."
sidebar_position: 5.5
---

AI agents reach RMIA Platform through the Model Context Protocol (MCP), which their client uses to
find tools and call them. Each tool is a command of the rmia CLI. An agent therefore reads and
changes what a person handles in a terminal or in the console, from environments and their services
to integrations, APIs, messaging objects, AI gateways, configurations and projects.

## Two ways to connect

The tools are the same on both.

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
before calling them. Deleting also needs an explicit confirmation. An object still deployed cannot be
deleted at all; the platform answers with a refusal that names the environment it runs in:

```text
the platform answered 409: <application> is deployed in <environment>. Recycle it from all environments first
```

Taking it down first is a second step you see go by.

## What an agent cannot do

Signing in and choosing the context, copying a project to a folder of a machine, and reading or
setting the values of configurations are not served to agents. They stay with a person in a terminal, or with an agent that has a shell and the
[rmia skill](/infra/agent-tasks/give-a-shell-agent-the-rmia-skill).

The commands that reach your servers over SSH (`rmia remote`: install k3s, add a server, install a
private link, run `kubectl` on a server) and the registration of a cluster from a kubeconfig of
your workstation are not served either, by the hosted server or by the local one. Run them yourself
in a terminal.

## Choosing the tools announced

An agent chooses better among fewer tools, and each one takes room in its context. The address of the
hosted server says which to announce:

| Address | Tools announced |
|---|---|
| `https://platform.rmia.io/mcp` | All of them |
| `…/mcp?toolsets=projects` | The code of the projects, their releases and the schemas they use |
| `…/mcp?toolsets=operations` | What runs in an environment, its logs, metrics and traces, and the configurations |
| `…/mcp?toolsets=infra` | Environments, their services and capacities, clusters, network, log routing |
| `…/mcp?readonly=true` | Only the tools that read |
| `…/mcp?discovery=true` | Seven tools for the context and the state, with `tool_search` and `tool_call` |

The parameters combine, as in `?toolsets=projects,operations&readonly=true`. `whoami`, `bu_list` and
`env_list` are always announced. An address gives no right: the platform checks yours on every call.

With `discovery=true`, the agent describes what it wants to do to `tool_search`, which gives the tools
for it with their arguments, then runs one with `tool_call`. Choose it when your client is connected
to many servers, or refuses a long list of tools. Your client then sees one tool, `tool_call`, for
every change: do not let it run that one without asking you, unless the connection only reads.

## Tools of the server

Each tool runs the command of the rmia CLI it is named after: `service_status` is
`rmia service status`. The `resource_` tools stand for the commands that integrations, API objects,
messaging objects and the objects of RMIA Agent Router share. The last column says how the tool is announced to your client, which can ask
you before a call that takes something down or deletes it.

The tools whose name ends in `_delete` or `_recycle`, and `capacity_disable`, do nothing without `yes`,
which stands for your agreement.

### Session and business units

| Tool | What it does | Effect |
|---|---|---|
| `whoami` | Gives the signed-in user, the region, the organization, the business unit and the environment | Reads |
| `bu_list` | Lists the business units of the organization | Reads |
| `bu_create` | Creates a business unit | Changes |

### Clusters and targets

| Tool | What it does | Effect |
|---|---|---|
| `cluster_list` | Lists the clusters the business unit can use, with their state | Reads |
| `cluster_delete` | Deletes a cluster from the platform | Takes down or deletes |
| `target_list` | Lists the targets, with the state of their cluster | Reads |
| `target_create` | Creates a target on a healthy cluster | Changes |
| `target_delete` | Deletes a target no environment uses | Takes down or deletes |

### Environments and their services

The services are `integration-engine`, `event-streams`, `logging` and `secret-service`.

| Tool | What it does | Effect |
|---|---|---|
| `env_list` | Lists the environments of the business unit | Reads |
| `env_status` | Gives the state of an environment, then of each service, private link and network policy | Reads |
| `env_events` | Lists what happened lately to the instances: restarts, out of memory, waiting for capacity, image not found. The cluster keeps an event for about an hour | Reads |
| `env_usage` | Adds up the CPU and the memory reserved, allowed and used, by object. What is still free is not given | Reads |
| `env_create` | Creates an environment on a target | Changes |
| `env_delete` | Deletes an environment once nothing is left in it | Takes down or deletes |
| `service_list` | Lists the services of the environment and where each stands | Reads |
| `service_status` | Gives the state of a service, as its page in the console | Reads |
| `service_activate` | Activates a service | Changes |
| `service_set` | Changes the settings of a service | Changes |
| `service_apply` | Deploys a service | Changes |
| `service_recycle` | Takes down what a service deployed and keeps its settings; without `yes`, nothing stops | Takes down or deletes |
| `service_delete` | Deletes a service of the environment | Takes down or deletes |

### Private links and network policies

| Tool | What it does | Effect |
|---|---|---|
| `link_list` | Lists the private links of the environment | Reads |
| `link_status` | Gives the state of a private link | Reads |
| `link_create` | Creates a private link | Changes |
| `link_apply` | Deploys a private link | Changes |
| `link_delete` | Deletes a private link | Takes down or deletes |
| `policy_list` | Lists the network policies of the environment | Reads |
| `policy_status` | Gives the state of a network policy | Reads |
| `policy_create` | Creates a network policy, with no rule yet | Changes |
| `policy_rules` | Writes the rules of a network policy in one direction | Changes |
| `policy_apply` | Deploys a network policy | Changes |
| `policy_delete` | Deletes a network policy | Takes down or deletes |

### Log destinations and flows

| Tool | What it does | Effect |
|---|---|---|
| `log_destination_list` | Lists the destinations of the logs, with their state | Reads |
| `log_destination_create` | Adds a destination | Changes |
| `log_destination_delete` | Removes a destination | Takes down or deletes |
| `log_flow_list` | Lists the log flows, with their destinations and state | Reads |
| `log_flow_create` | Adds a flow that sends logs to destinations | Changes |
| `log_flow_delete` | Removes a log flow | Takes down or deletes |

### Integrations, API objects, messaging objects and AI gateways

These tools take a `kind`: `integration`, `integration-group`, `api-gateway`, `api-upstream`,
`api-instance`, `api-auth-gateway`, `api-group`, `stream-cluster`, `stream-user`,
`stream-topic`, `ai-gateway`, `ai-provider`, `ai-model` or `ai-tool`. An `ai-tool` is an MCP server behind
an AI gateway of [RMIA Agent Router](/agent-router/tool-servers), and not one of the tools listed here.
`resource_set`, `resource_fields` and the three capacity tools do not take the two kinds of groups;
`resource_scale` takes `integration`, `api-gateway`, `api-auth-gateway`, `stream-cluster` and `ai-gateway`, and
`resource_source` takes `integration`;
`group_bind` and `group_unbind` take only those.

| Tool | What it does | Effect |
|---|---|---|
| `resource_list` | Lists the objects of one kind in the environment, with their state | Reads |
| `resource_status` | Gives the state of an object, its problems, its last revision, its components, instances and endpoints | Reads |
| `resource_fields` | Lists the settings a kind accepts, with their types, defaults and choices | Reads |
| `resource_source` | Gives the routes an integration was deployed from: its files, or its project with the tag, or the branch and commit | Reads |
| `resource_create` | Creates an object, and deploys it when `apply` is true | Changes |
| `resource_set` | Changes the settings of an object | Changes |
| `resource_apply` | Deploys an object, and follows the deployment with `wait`; `last_build` starts the last image built for an integration, without building | Changes |
| `resource_rollback` | Puts an object back to one of its revisions, and deploys it | Takes down or deletes |
| `resource_scale` | Changes the number of instances of an object, or their CPU and memory. Refused for the instances when an autoscaling sets their number | Changes |
| `resource_capacity_list` | Lists the capacities an object can have, with their settings; with `capacity`, the fields of one | Reads |
| `resource_capacity_set` | Enables a capacity of an object in the environment, or changes its settings | Changes |
| `resource_capacity_reset` | Takes back the setting of a capacity made for the environment | Takes down or deletes |
| `resource_recycle` | Undeploys an object and keeps its settings; without `yes`, nothing stops and the objects that depend on it are listed | Takes down or deletes |
| `resource_delete` | Deletes an object with its settings; refused while it is deployed | Takes down or deletes |
| `gateway_listener_list` | Lists the access points of a gateway; for an API gateway, also how an API instance reaches each | Reads |
| `gateway_listener_options` | Lists the domains and the certificates an access point can use, and whether each certificate is available in the environment | Reads |
| `gateway_listener_add` | Adds an access point to a gateway, beside those it has | Changes |
| `group_bind` | Binds a group to the environment | Changes |
| `group_unbind` | Takes a group out of the environment, with what it runs there | Takes down or deletes |

An API gateway and an auth gateway get a generated name, so the agent gives an alias. To open a gateway
over HTTPS, it reads `gateway_listener_options`, calls `secret_distribute` when the certificate is not
available, then `gateway_listener_add` and `resource_apply`. These three tools act on an API gateway;
with `kind` set to `ai-gateway`, they act on an AI gateway.

The key of an AI provider never passes through the agent. You create it in Secret Manager from the
template `ai-provider-key`, and the agent finds its name with `secret_list`, makes it available with
`secret_distribute`, then gives that name in the settings of the `ai-provider`.

### Builds of the integrations

RMIA Integration Engine builds an image from the routes before it runs them.

| Tool | What it does | Effect |
|---|---|---|
| `build_queue` | Lists the builds running and waiting in the environment, with their position and why they wait | Reads |
| `build_logs` | Gives the phase of the last build of an integration, its error, its steps and the last lines it wrote | Reads |

The position is the order of the requests. The engine can start a later build first when an earlier
one waits for another build to finish.

### Logs, metrics and traces

These tools read what RMIA Observe keeps of one object, over the last 24 hours unless `since` says
otherwise, 7 days at most. They take a `kind`: `integration`, `api-gateway`, `ai-gateway` or
`stream-cluster`; a messaging cluster has no traces. The lines of an AI gateway give the model, the provider
that answered and the tokens, or the tool server and its tool, never the question nor the answer. A call
that failed names no provider. Passwords, tokens and keys found in a line are replaced by `***`. On the
hosted server, a user has 60 of these readings a minute.

| Tool | What it does | Effect |
|---|---|---|
| `health_check` | Sums up an object: state, instances, errors, usage, likely cause and the tool to call next | Reads |
| `logs_errors` | Groups the errors of the logs, with their number, their first and last time and a stack | Reads |
| `logs_read` | Reads the lines of the logs, filtered by level, text or instance, or those around a time | Reads |
| `metrics_list` | Lists the metrics kept of a kind of object | Reads |
| `metrics_query` | Gives one metric over a period, with its minimum, maximum, mean and last value | Reads |
| `camel_routes` | Lists the Camel routes of a running integration, with their messages, failures and mean time | Reads |
| `traces_search` | Finds the traces of the calls handled, such as the slow ones or those in error | Reads |
| `trace_show` | Gives the steps of a trace | Reads |

### Capacities of the environment parts

| Tool | What it does | Effect |
|---|---|---|
| `capacity_list` | Lists the capacities of a part of the environment or of an object, enabled or not | Reads |
| `capacity_show` | Gives a capacity with the fields of its form | Reads |
| `capacity_enable` | Enables a capacity of a part of the environment, or changes its settings | Changes |
| `capacity_disable` | Disables a capacity and removes its settings | Takes down or deletes |

### Deployments in detail

The `part` names what to look at, such as `service/logging`, `link/<name>` or
`integration/<name>`. An object that is part of a group is read with the application of its group.

| Tool | What it does | Effect |
|---|---|---|
| `app_show` | Gives the application behind a part and where it stands | Reads |
| `app_workflow` | Gives the run of the deployment workflow under way, or the last one, step by step | Reads |
| `app_instances` | Lists the instances (pods) of the application | Reads |
| `app_endpoints` | Lists the addresses the application answers on | Reads |
| `app_revisions` | Lists the revisions of the application, newest first | Reads |
| `app_deployments` | Lists its deployments, with their result | Reads |
| `app_deployment` | Gives one deployment, step by step | Reads |

### Projects and routes

| Tool | What it does | Effect |
|---|---|---|
| `project_list` | Lists the projects of the business unit | Reads |
| `project_templates` | Lists the templates a project can be made from | Reads |
| `project_create` | Creates a project in the Git source of the business unit, from a template or empty | Changes |
| `project_files` | Lists the files of a project, on a branch, a tag or a commit | Reads |
| `project_read` | Gives the text of a file of a project | Reads |
| `project_write` | Writes, moves or removes files of a project, in one commit | Changes |
| `project_validate` | Checks the files of a project without deploying it, and gives each problem with its file and its line | Reads |
| `project_history` | Lists the last commits of a project | Reads |
| `project_diff` | Shows what changed in a project between two branches, tags or commits | Reads |
| `project_releases` | Lists the releases of a project | Reads |
| `project_release` | Publishes a release of a project on a tag | Changes |
| `project_wiki_list` | Lists the pages of the wiki of a project | Reads |
| `project_wiki_read` | Gives the Markdown of a page of the wiki, with its revision | Reads |
| `project_wiki_write` | Creates a page of the wiki, or replaces its content | Changes |
| `project_wiki_delete` | Deletes a page of the wiki | Takes down or deletes |
| `project_catalog_list` | Searches the Camel components, kamelets and processors of the integration editor | Reads |
| `project_catalog_show` | Gives the options of a component, a kamelet or a processor | Reads |
| `project_delete` | Deletes a project and everything in its repository | Takes down or deletes |
| `route_init` | Gives the text of a basic route in the YAML DSL, ready to run | Reads |

### Configurations of Secret Manager

None of these tools gives the values of a configuration.

| Tool | What it does | Effect |
|---|---|---|
| `secret_templates` | Lists the templates of configurations | Reads |
| `secret_template` | Gives the values a template holds | Reads |
| `secret_list` | Lists the configurations of the business unit | Reads |
| `secret_show` | Gives a configuration and where it is distributed, without its values | Reads |
| `secret_distributions` | Lists the distributions, of one configuration or of all | Reads |
| `secret_distribute` | Makes a configuration available in the environment | Changes |
| `secret_undistribute` | Takes a configuration out of the environment | Takes down or deletes |
| `secret_delete` | Deletes a configuration | Takes down or deletes |

## Related pages

- [rmia CLI Command Reference](/infra/rmia-cli)
- [Deploy a First Integration with the rmia CLI](/infra/cli-tutorial/deploy-a-first-integration-with-the-rmia-cli)
