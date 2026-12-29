---
title: rmia CLI Command Reference
description: "Reference of the rmia CLI, the command line of RMIA Platform: sign-in, business unit and environment, objects, clusters and the MCP server."
sidebar_position: 5
---

`rmia` is the command line of RMIA Platform. It works through the same API as the console and with
your rights, so what you create from a terminal shows in the console under the same names. This
page lists the commands by what they are for, then the options, states and files they share. Source
and releases are in [cml-x/rmia-cli](https://github.com/cml-x/rmia-cli).

For the details of one command, ask it: `rmia <command> --help` says what the command needs, what
it changes, what it prints, whether it can run again, and which command usually comes next. The
help of `rmia route init` ends with these lines:

```text
Needs:    nothing: the platform is not called.
Writes:   the file, or nothing with --print.
Prints:   the file written, or the route with --print.
Again:    refused: the file exists.
Next:     change the route, then rmia integration create <name> --routes <file> --apply.
```

## Sign-in and context

Most commands act in a business unit, and many in an environment of it. `rmia login` chooses both
the way the console does; `set-bu` and `set-env` change them afterwards.

| Command | What it does |
|---|---|
| `rmia login` | Signs in from the browser, then chooses the business unit and the environment |
| `rmia logout` | Ends the session of this workstation |
| `rmia whoami` | Shows the user, the region, the organization, the business unit and the environment |
| `rmia set-bu [<business unit>]` | Changes the business unit, by name or id, or from a list |
| `rmia set-env [<environment>]` | Changes the environment, by name or alias, or from a list |
| `rmia bu list`, `rmia bu create <name>` | Lists the business units of the organization, or creates one (12 characters at most, in capitals) |
| `rmia config init --region <region>`, `rmia config show` | Points the CLI at a region, or shows its settings |
| `rmia version` | Shows the version installed |

## Environments and their services

| Command | What it does |
|---|---|
| `rmia env list`, `rmia env status` | Lists the environments, or shows one with the state of each service, link and policy |
| `rmia env events`, `rmia env usage` | What happened lately to the instances of the environment (`--warnings` keeps the problems), and the CPU and memory reserved and used by each object |
| `rmia env create --alias --target`, `rmia env delete --yes` | Creates an environment on targets, or deletes an empty one |
| `rmia service <action> <service>` | Activates, configures, deploys, takes down or removes a service: `integration-engine`, `event-streams`, `logging`, `secret-service` |
| `rmia capacity <action> <kind>/<name>` | Lists, shows, enables or disables the capacities of a part of the environment. `list` and `show` also take an object, such as `integration/<name>`, `ai-gateway/<name>` or `stream-cluster/<name>` |
| `rmia link <action>` | Private links, and the file their remote side is installed from |
| `rmia policy <action>` | Network policies and their rules |
| `rmia log destination <action>`, `rmia log flow <action>` | Where the Log Exporter sends logs, and which logs go there |

## Integrations, APIs, messaging and AI

Integrations and the objects of API Manager, RMIA Event Streams and RMIA Agent Router share one set
of actions, the ones of their pages in the console.

| Command | Objects |
|---|---|
| `rmia integration` | Integrations, from a route file (`--routes`) or from a project (`--project`, `--ref`) |
| `rmia group` | Integration groups, deployed together |
| `rmia api gateway`, `upstream`, `instance`, `auth-gateway`, `group` | The objects of API Manager |
| `rmia api gateway listener` | The access points of a gateway: `list`, `options` for the domains and certificates it can use, `add` |
| `rmia stream cluster`, `user`, `topic` | Kafka brokers, users and topics, once RMIA Event Streams is active |
| `rmia ai gateway`, `provider`, `model`, `tool` | The objects of [RMIA Agent Router](/agent-router/getting-start): AI gateways, the providers of models, the models applications call and the tool servers agents use |
| `rmia ai gateway listener` | The access points of an AI gateway, with the same actions |

| Action | What it does |
|---|---|
| `list` | Lists the objects of the environment with their state; `--gateway` keeps the models or the tool servers of one AI gateway |
| `status <name>` | Shows what the detail page of the console shows; `--verbose` adds what a diagnosis needs |
| `create <name>` | Creates the object with the checks and the default policies of the console; `--apply` deploys it at once |
| `set <name>` | Changes its settings; the keys given replace those it has |
| `apply <name>` | Deploys it in the environment; `--wait` follows the deployment until it settles. For an integration, `--last-build` starts the last image built again, without building |
| `rollback <name> <revision>` | Puts it back to one of its revisions, and deploys it |
| `recycle <name> --yes` | Takes it down from the environment. Without `--yes`, nothing stops and the objects that depend on it are listed. The instances of an AI gateway can take up to six minutes to go |
| `delete <name> --yes` | Deletes it; refused while it is still deployed somewhere. The models that name a deleted provider stay deployed and answer with an error: they are listed |
| `health <name>` | Sums up an integration, an API gateway, an AI gateway or a Kafka broker: state, errors, usage and likely cause |
| `logs <name>`, `errors <name>` | Reads the logs of the same four kinds, or groups their errors; the last 24 hours unless `--since` says otherwise, 7 days at most |
| `metric list`, `metric show <name>` | Lists their metrics, and reads one over a period |
| `routes <name>` | Lists the Camel routes of a running integration, with their messages, failures and mean time |
| `traces <name>` | Finds the traces of the calls an integration, an API gateway or an AI gateway handled; `rmia trace show <trace>` gives the steps of one |
| `fields` | Lists the settings the kind accepts, with their types, their defaults and the values of a choice |
| `capacity set`, `capacity reset` | Sets a capacity for the environment, or takes the setting back. A capacity that does not exist for the object is refused, with the list of those that do |
| `bind`, `unbind` | For groups, instead of `set`, `fields` and `capacity`: brings a group into an environment, or takes it out |

An object inside a group is named `<group>/<component>`. It is deployed with its group, and taken
down with the group as a whole.

## Configurations

`rmia secret` handles the configurations of the business unit and their templates: `templates`,
`template`, `list`, `show`, `create`, `set`, `reveal`, `delete`, `distribute`, `distributions` and
`undistribute`. `create` and `set` read the values from a JSON file or from the standard input,
never from the command line, so that they do not end up in the history of the shell.

## Projects and routes

| Command | What it does |
|---|---|
| `rmia route init [<file>]` | Writes a route that runs as it is, in `routes.yaml` by default |
| `rmia project list`, `rmia project templates` | Lists the projects of the business unit, or the templates to start one from |
| `rmia project create <name>` | Creates a project, from `--template` or empty, and writes its files in `./<name>` |
| `rmia project fetch <name>` | Writes the files of an existing project in `./<name>`; `--ref` picks a branch, tag or commit |
| `rmia project init [<name>]` | Creates a project from Blank Routes in the current folder |
| `rmia project push -m <message>` | Sends the changed files of a project folder, in one commit |
| `rmia project files <name>`, `rmia project read <name> <path>` | Lists the files of a project in its repository, or gives the text of one; `--ref` picks a branch, tag or commit |
| `rmia project write <name> -m <message>` | Writes, moves or removes files in the repository without a local copy, in one commit |
| `rmia project validate <name>` | Checks the files of a project without deploying it, and gives each problem with its file and its line |
| `rmia project history <name>` | Lists the last commits, with their author; `--path` keeps those that changed a file |
| `rmia project diff <name> <from> [<to>]` | Shows what changed between two branches, tags or commits; `--summary` leaves the lines out |
| `rmia project release <name> --tag <tag>`, `rmia project releases <name>` | Publishes a release on a tag, or lists them |
| `rmia project wiki list <project>`, `rmia project wiki read <project> <page>` | Lists the pages of the wiki of a project, or prints the Markdown of one |
| `rmia project wiki write <project> <page> --file <file>` | Creates a page of the wiki, or replaces its content; `--if-revision` writes only when nobody changed the page since you read it |
| `rmia project wiki delete <project> <page> --yes` | Deletes a page of the wiki |
| `rmia project catalog` | Searches the Camel components, kamelets and processors of the integration editor |
| `rmia project git-source show`, `set` | Shows or changes where the projects of the business unit are kept |
| `rmia project delete <name> --yes` | Deletes the repository of a project |

`project validate` tells an error, which keeps the project from being built or started, from a
warning, which is to be looked at. It reads the routes written in YAML, and leaves the options of
the components to the build.

`project create` and `project fetch` refuse a folder that already holds files, before anything is
created on the platform.

### Update pom.xml when pushing

A route that uses a new component needs its dependency in `pom.xml`. The Web IDE adds it while you
edit; for a project changed on your machine, `rmia project push` does it with `--regenerate-pom`:

```bash
rmia project push -m "Read the CSV files" --regenerate-pom --dry-run
rmia project push -m "Read the CSV files" --regenerate-pom
```

The command reads the routes under `src/main/resources`, the code under `src/main/java` and the
dependencies of `.camel.json`. It adds to `pom.xml` those that are missing, writes the file in the
folder, then sends it with the other changes. The rest of the file stays as you wrote it, and a
project without a `pom.xml` gets one.

Camel components that no route and no declaration names are listed and kept, because Java code or
the option of an endpoint may still need them. Add `--prune-pom` to remove them. A project whose
`.camel.json` says `"generatePom": false` keeps its `pom.xml` by hand, and the option is refused.

## Deployments in detail

`rmia app` reads what a part of an environment deployed, as the detail pages of the console do:
`show`, `components`, `resources`, `resource`, `instances`, `instance`, `endpoints`, `revisions`,
`workflow`, `deployments` and `deployment`. The part is named `<kind>/<name>`, such as
`service/integration-engine`, `link/partner` or `integration/orders`.
[Inspect the Application Behind a Part of an Environment](/infra/cli-tasks/inspect-the-application-of-an-environment-part)
walks through them.

## Clusters and servers

| Command | What it does |
|---|---|
| `rmia cluster list` | Lists the clusters the business unit can use, with their state |
| `rmia remote init` | Makes the SSH key of `rmia` when there is none and prints its public key, to add to your servers |
| `rmia remote cluster init` | Installs a k3s server on a host over SSH and writes its kubeconfig |
| `rmia remote server add` | Joins another host to that server as an agent node, over WireGuard |
| `rmia remote use <host>` | Chooses the current server, the one the `rmia remote` commands act on without `--host`; `remote cluster init` does it for the server it installs |
| `rmia remote list` | Lists the servers known on this workstation, with their user and key, the current one marked `*` |
| `rmia remote kubectl <arguments>` | Runs `kubectl` on the current server, or on the one of `--host`, over SSH, such as `rmia remote kubectl get node` |
| `rmia cluster create` | Registers a cluster with the platform: a k3s installed with `rmia`, or an existing Kubernetes with `--kubeconfig` |
| `rmia cluster join` | Makes a cluster register by itself and open a tunnel to the platform, over SSH on a k3s server or with `--kubeconfig`: no port opened to the platform, no kubeconfig sent. `--cancel` gives up a join that did not end |
| `rmia cluster status <name>` | Tells whether the cluster has what it needs to run environments, component by component |
| `rmia cluster upgrade <name>` | Installs the base of the cluster, brings it to the versions of the platform, or tries again after a failure |
| `rmia cluster delete` | Removes a cluster from the platform, with `--yes`; k3s and what runs on it stay on the servers |
| `rmia cluster enable <addon>`, `rmia cluster disable <addon>` | Adds the cluster to a service of the platform, such as `otel`, or removes it |
| `rmia target list`, `create`, `delete` | The targets, the namespaces environments deploy to |
| `rmia remote private-link create` | Installs the remote side of a private link on a host of yours |

The commands that reach a host act on the one of `--host` or, without it, on the current server.
The user and the key of a server are recorded the first time, so `--user` and `--ssh-key` are given
once per server. They connect with an SSH key only, never a password. A host that is not yet in `~/.ssh/known_hosts` is refused until you check its key and
add `--accept-new-host`; a host whose key changed is refused. A user other than `root` needs `sudo`
without a password. `remote cluster init` and `remote server add` can be run again on the same host.

A cluster, and the addons it is added to, belong to the business unit of `set-bu`, to another one
with `--business-unit`, or to the whole organization with `--org`. Only the last one is open to
every business unit.

[Install k3s on a Server and Register It as a Runtime Plane](/infra/tasks/register-a-k3s-cluster)
and [Add a k3s Agent Node over WireGuard](/infra/tasks/add-a-k3s-node) give their options in context.

## Addons of command-line tools

An addon is a command-line tool that `rmia` installs with the official script of its project. The
first one is `camel`, the Camel CLI (Camel JBang), which writes and runs Apache Camel routes on the
workstation. It needs Java 21 or later.

| Command | What it does |
|---|---|
| `rmia addon list` | Lists the addons, whether each is enabled on this workstation, and the program `rmia` runs for it |
| `rmia addon enable <addon>` | Installs the tool with its script, at the version the platform runs (4.22 for `camel`, the latest release of that line); `--version` installs another, such as `4.22.2` |
| `rmia addon disable <addon>` | Stops using the tool from `rmia`; the tool stays installed, and the command to remove it is printed |

Once `camel` is enabled, `rmia init hello.yaml` writes a first route, as `camel init hello.yaml`
does. It is the only command of Camel that `rmia` runs; the others are run with the tool itself, such
as `camel run hello.yaml --dev`. Without the addon, `rmia init` is refused, with the command that
enables it. It ends with the exit status of Camel.

[Run Apache Camel Routes on the Workstation with the camel Addon](/infra/cli-tasks/run-camel-routes-locally-with-the-camel-addon)
goes through it step by step.

## MCP server

`rmia mcp serve` serves the commands of the CLI as tools to an AI client on the same workstation,
with the session of `rmia login`.
[How AI Agents Reach RMIA Platform over MCP](/infra/rmia-mcp-server) explains what it serves.

## Options shared by many commands

| Option | Effect |
|---|---|
| `--business-unit <id>` | Acts in another business unit, for this command only |
| `--env <environment>` | Acts in another environment, by name or alias, for this command only |
| `-o json` | Prints the answer of the platform as it is, for scripts |
| `--wait <duration>` | After a deployment, follows it until it settles, for at most this long, then shows the state of that deployment. A tool of the MCP server waits three minutes at most, and the deployment goes on after that |
| `--file <file>` | Reads settings from a JSON file, as the form of the console writes them |
| `--set key=value` | Gives one setting; a dotted key reaches into an object, such as `wireguard.port=51830`. Repeatable |
| `--yes` | Confirms a deletion, a `recycle` or `capacity disable`, which do nothing without it. `rmia link recycle` and `rmia policy recycle` do not ask for it |

## States

Each state shows the label of the console and a signal. In a terminal the signal is a colored dot;
written to a file or a pipe, it follows the label, as in `Running (green)`.

| Signal | Meaning | Examples |
|---|---|---|
| green | Ready | Running, Healthy, Connected |
| orange | Not ready yet, or retrying | Not ready, Waiting for the remote side, Retrying after an error |
| red | Failed | Failed, Deployment failed, Unhealthy |
| blue | Under way | Preparing, Applying, In progress |
| gray | Not running, by choice or not yet | Not activated, Not deployed, Stopped |

## Files on the workstation

| File | What it holds |
|---|---|
| `~/.rmia/config.json` | The region, the organization, the business unit and the environment; no secret |
| `~/.rmia/credentials.json` | The session, readable by you only; `rmia logout` deletes it |
| `~/.rmia/clusters/<host>.yaml` | The administrator kubeconfig of a cluster installed with `rmia`; keep it as you keep an SSH key |
| `~/.rmia/ssh/id_ed25519` | The SSH key of `rmia remote init`, readable by you only; `.pub` beside it |
| `~/.rmia/remote/servers.json` | The servers `rmia remote` reached, with their user and key, and the current one; no secret |
| `~/.rmia/addons/addons.json` | The addons enabled and the program `rmia` runs for each |

`rmia config init`, which the install script runs, writes `config.json` only: the servers and the
addons stay as they are.

The environment variable `RMIA_HOME` moves the `~/.rmia` folder, which gives a second session and
context on the same machine. Several `rmia` can run at once and share one folder safely.

## Regions

Without a region, the CLI talks to `https://platform.rmia.io`. A region `<region>` is the console
at `https://<region>.platform.rmia.io`, given to the install script with `--region` or to
`rmia config init`. The CLI reads everything else from the console of the region.

## Related pages

- [Deploy a First Integration with the rmia CLI](/infra/cli-tutorial/deploy-a-first-integration-with-the-rmia-cli)
- [Install the rmia CLI and Sign In](/infra/tasks/install-the-rmia-cli)
- [Create a Project from a Template and Fetch Its Files](/infra/cli-tasks/create-and-fetch-a-project)
- [Install the Remote Side of a Private Link with rmia](/infra/tasks/install-the-remote-side-of-a-private-link)
