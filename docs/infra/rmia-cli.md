---
title: rmia CLI Reference
sidebar_position: 5
---

`rmia` is the command line of the platform. It does what the console does, through the same API,
so that what it creates shows in the console under the same names: clusters, targets,
environments, their services, private links, network policies, log destinations and flows,
capacities, and the projects of a business unit. It reads the KubeVela application behind each
part of an environment as the detail pages of the console do. On servers you operate, it installs
k3s and the remote side of private links over SSH. Source and releases are in
[cml-x/rmia-cli](https://github.com/cml-x/rmia-cli).

Every command has a help written for people and for agents: `rmia <command> --help` gives what it
does, what it needs, what it writes, what it prints, whether it can run again, and what comes next.

An AI agent reaches the same commands as MCP tools, from the hosted server of the platform or from
`rmia mcp serve`. [How the MCP Server of RMIA Platform Serves Agents](/infra/rmia-mcp-server)
explains both.

## Commands

### Session and context

| Command | What it does |
|---|---|
| `rmia config init --region <region>` | Reads the settings of the region from `https://<region>.platform.rmia.io/api/cli` and writes them in `~/.rmia/config.json`; the install script runs it |
| `rmia config show` | Prints `~/.rmia/config.json` |
| `rmia login` | Signs in from the browser (authorization code with PKCE), records the organization and its business units, then chooses the business unit and the environment as the console does: the only one, or one picked in a list; with no business unit, you name a first one, created in capitals |
| `rmia logout` | Deletes the session of this workstation |
| `rmia whoami` | Prints the user, the region, the organization, the business unit and the environment |
| `rmia set-bu [<business unit>]`, `rmia switch-bu` | Records the business unit, by name or id, after checking it belongs to your organization; without one, a list to choose from |
| `rmia bu list`, `rmia bu create <name>` | Lists the business units of your organization; creates one, its name in capitals, 12 characters at most |
| `rmia set-env [<environment>]`, `rmia switch-env` | Records the environment, by name or alias, that commands act in without `--env`; without one, a list to choose from |
| `rmia version` | Prints the version |

### Clusters, targets and environments

| Command | What it does |
|---|---|
| `rmia cluster list` | Lists the clusters the business unit can use, with their state (green when Healthy) |
| `rmia create cluster` | Registers a cluster with the platform: an existing Kubernetes with `--kubeconfig`, or a k3s installed with `rmia install k3s` |
| `rmia enable <addon>`, `rmia disable <addon>` | Adds the cluster to a service of the platform, such as `otel`, or removes it |
| `rmia target list [--cluster]` | Lists the targets, the namespaces environments deploy to |
| `rmia target create --cluster --alias` | Creates a target on a healthy cluster |
| `rmia target delete <target>` | Deletes a target |
| `rmia env list` | Lists the environments; `*` marks the one of `set-env` |
| `rmia env create --alias --target` | Creates an environment on targets; `--use` records it with `set-env` |
| `rmia env status` | The state of the environment and of each of its services, links and policies |
| `rmia env delete <environment>` | Deletes an environment, refused while a service, link or policy is left |

### Parts of an environment

| Command | What it does |
|---|---|
| `rmia service list\|status\|activate\|set\|apply\|recycle\|delete <service>` | The services: `integration-engine`, `event-streams`, `logging`, `secret-service` |
| `rmia link list\|create\|set\|apply\|status\|file\|recycle\|delete <link>` | The private links, and the file of their remote side |
| `rmia policy list\|create\|rules\|status\|apply\|recycle\|delete <policy>` | The network policies and their ingress and egress rules |
| `rmia log destination list\|create\|delete` | Where the Log Exporter sends the logs |
| `rmia log flow list\|create\|delete` | Which destinations get the logs |
| `rmia capacity list\|show\|enable\|disable <kind>/<name> [<capacity>]` | The capacities a part offers, with the fields of their forms |

### Application behind a part

| Command | What it shows |
|---|---|
| `rmia app show <kind>/<name>` | The application, its component, its state in the environment, its problems, last revision and deployment |
| `rmia app components <kind>/<name>` | Its components with their state, namespace, cluster and capacities |
| `rmia app resources <kind>/<name>` | The Kubernetes resources it deployed |
| `rmia app resource <kind>/<name> <resource kind> <resource name>` | One of them as it is in the cluster |
| `rmia app instances <kind>/<name>` | Its pods and their phase |
| `rmia app instance <kind>/<name> <pod>` | One pod with its containers and events |
| `rmia app endpoints <kind>/<name>` | The addresses its services answer on |
| `rmia app revisions <kind>/<name>` | Its revisions in the environment |
| `rmia app workflow <kind>/<name>` | The run of its workflow under way or last, step by step, and its workflows |
| `rmia app deployments <kind>/<name>` | The runs of its workflow in the environment |
| `rmia app deployment <kind>/<name> <deployment>` | One run, step by step |

[Inspect the Application Behind a Part of an Environment](/infra/cli-tasks/inspect-the-application-of-an-environment-part)
walks through them.

### Integrations, APIs, Event Streams and configurations

Each kind below has the same commands, built on the rules of its console page: `list` with the
state of each, `status` (the detail page of the console, read in one call), `create`, `set`,
`apply`, `recycle`, `delete --yes`, and `capacity set|reset`. A group has `bind` and `unbind`
instead of `set` and `capacity`. An object is named by the name of its application, its alias, or
the name of its component; `<group>/<component>` reaches one inside a group.

An integration or an API instance lives in an application of its own, or as a component of a
group's application. `list` shows both, those of a group as `<group>/<component>`. Each is read,
changed and applied through its own collection or through its group's, so the permission
checked is the one the console checks. `create --group` adds it to the group; `apply` of one in
a group runs the group's workflow, or with `--workflow component` the workflow of that
component; `recycle` is refused for it, since the group is undeployed as a whole.

| Command | Objects | Console app |
|---|---|---|
| `rmia integration` | Integrations, with routes inline (`--routes`) or from a project (`--project`, `--ref`) | Runtime |
| `rmia group` | Integration groups | Runtime |
| `rmia api gateway\|upstream\|instance\|auth-gateway\|group` | API gateways, upstreams, API instances, auth gateways, API groups | API Manager |
| `rmia stream cluster\|user\|topic` | Messaging clusters, users and topics; RMIA Event Streams must be active | RMIA Event Streams |
| `rmia secret` | Configurations: `templates`, `template`, `list`, `show`, `reveal`, `create`, `set`, `delete`, `distribute`, `distributions`, `undistribute` | Secret Manager |

What these commands follow from the console:

- `create` proposes the name the console proposes, applies its checks with its messages, and adds
  the policies it adds (security, backend traffic and client traffic for a gateway; security and
  backend traffic for an API instance).
- `apply` runs `workflow-<environment>`, started as from the console; `--workflow component` runs
  the workflow of the component, `--force` applies when nothing changed, `--wait` follows it.
- `delete` is refused while the object is deployed in an environment: recycle it everywhere
  first.
- `capacity set` binds the setting to the deploy step of the environment, as the console does.
- `status` asks the console app at `<console>/<app>/api/view`, which answers what the detail page
  shows: state, problems, components, instances, endpoints, and what is specific to the kind, such
  as the phase, runtime and build of an integration.
- `secret create` and `secret set` take the values from a JSON file or the standard input, never
  from the command line. `secret distribute` distributes to every target of the environment.

### Projects

| Command | What it does |
|---|---|
| `rmia project list` | Lists the projects of the business unit |
| `rmia project templates` | Lists the templates a project can be made from |
| `rmia project create <name>` | Creates a project from `--template` or empty, then writes its files in `./<name>`; `--no-fetch` leaves them on the platform |
| `rmia project fetch <name>` | Writes the files of an existing project in `./<name>` |
| `rmia project init [<name>]` | Creates a project from Blank Routes and writes its files in the current folder |
| `rmia route init [<file>]` | Writes a basic route in the YAML DSL, ready to run: from `--from` (a timer by default), it logs each body. `--print` prints it; `rmia integration create <name> --routes <file>` sends it |
| `rmia project push [<folder>] -m <message>` | Sends the files changed in a folder to its project, in one commit |
| `rmia project catalog runtimes\|list\|show` | The catalog of the integration editor: Camel components, kamelets and processors, searched as in the editor |
| `rmia project release <name> --tag <tag>`, `rmia project releases <name>` | Publishes a release of a project on a tag, as the editor does; lists them |
| `rmia project delete <name> --yes` | Deletes the repository of a project |
| `rmia project git-source show\|set` | The Git source of the business unit: the Managed Git Provider, or a GitLab, GitHub or Gitea of yours |

### Servers over SSH

| Command | What it does |
|---|---|
| `rmia install k3s` | Installs a k3s server over SSH and writes its kubeconfig |
| `rmia add node` | Joins a host to a k3s server as an agent, over WireGuard |
| `rmia install private-link` | Installs the remote side of a private link from the file of `rmia link file` |

## Options common to several commands

| Option | Commands | Effect |
|---|---|---|
| `--business-unit <id>` | All commands acting in a business unit | Another business unit than the one of `set-bu`, for this command |
| `--env <environment>` | All commands acting in an environment | Another environment than the one of `set-env`, by name or alias, for this command |
| `-o json` | Lists, statuses, `capacity`, `app` | The answer of the platform as it is, for scripts and agents |
| `--verbose` | `status` of an integration, a group, an API object or a messaging object | Adds what a diagnosis needs: the conditions one by one, with their reason and message, the build steps, the image, the dependencies and the Camel properties. Without it, a line counts the conditions and their warnings |
| `--wait <duration>` | `service apply`, `link apply`, `policy apply`, every `apply` and `create --apply` | Follows the deployment every 10 seconds until it settles, then prints the state |
| `--file <file>` | Commands taking settings | JSON file of the settings, as the form of the console writes them |
| `--set key=value` | Commands taking settings | One setting; a dotted key reaches into an object (`wireguard.port=51830`), a JSON value stays JSON. Repeatable |
| `--page`, `--page-size` | `app revisions`, `app deployments` | Page from 1, and entries per page (100 at most) |

## Parts of an environment and their applications

Each part lives in a KubeVela application of the environment. `rmia capacity` and `rmia app` take
the part as `<kind>/<name>`.

| Kind | Name | Application | Component |
|---|---|---|---|
| `service` | `integration-engine` | `<environment>-camel` | `<environment>-camel-integration-service` |
| `service` | `event-streams` | `<environment>-messaging` | `<environment>-camel-messaging-service` |
| `service` | `logging` | `<environment>-logging` | `<environment>-logging` |
| `service` | `secret-service` | `<environment>-secret` | `<environment>-secret-service` |
| `link` | the link | `<environment>-link-<link>` | `<link>`, type `private-link` |
| `policy` | the policy | `<environment>-policy-<policy>` | `<policy>`, type `networkpolicy` |
| `destination` | the destination | the application of the Log Exporter | `<destination>`, type `log-output-<kind>` or `log-default-output` |
| `flow` | the flow | the application of the Log Exporter | `<flow>`, type `log-flow` |
| `app` | an application | the application of that name | none |

A part made before each had an application of its own can still sit in the application named
after the environment, or in `<environment>-network`. `rmia app` says so, and what it shows then
covers the other parts of that application too.

## States

States carry the label of the console and a signal. In a terminal the signal is a colored dot;
in a file or a pipe it follows the label in brackets, as in `Running (green)`.

| Signal | Meaning |
|---|---|
| green | Ready, Running, Healthy, Connected, Working, succeeded |
| orange | Not ready, Waiting for the remote side, Retrying after an error, Waiting for approval, Not working, Pending pod |
| red | Failed, Deployment failed, Not healthy, Unhealthy, a container that is not running |
| blue | Something under way: Preparing, Applying, Waiting for resources, In progress, a running revision or step |
| gray | Not activated, Not deployed, Not applied yet, Stopped, Pending log component |

## Options of the server commands

### Sign-in

| Option | Command | Effect |
|---|---|---|
| `--no-browser` | `login` | Device code, confirmed from another device |
| `--callback-port` | `login` | Local port the browser comes back to; 53682, the one registered with the platform |
| `--issuer`, `--api-url` | `login` | Sign in elsewhere than the region of `config.json` |
| `--region` | `config init` | Region of the platform; the default region without it |

### SSH, for `install k3s`, `add node`, `install private-link`, `create cluster`

| Option | Effect |
|---|---|
| `--host` | Address of the host, `host` or `host:port` |
| `--user` | SSH user. Another user than `root` needs `sudo` without password |
| `--ssh-key` | Private key; without it, the keys of the SSH agent |
| `--known-hosts` | `known_hosts` file; `~/.ssh/known_hosts` by default |
| `--accept-new-host` | Adds the key of a host not yet in `known_hosts`. Compare its fingerprint first |

SSH takes a key only, never a password. A host whose key changed is refused.

### Owner, for `create cluster`, `enable`, `disable`

| Option | Effect |
|---|---|
| none | The business unit recorded with `set-bu` |
| `--business-unit <id>` | Another business unit, for this command |
| `--org <id>` | The whole organization: every business unit of it can use the cluster |

`--business-unit` and `--org` cannot be combined.

### `install k3s`

| Option | Effect |
|---|---|
| `--hub-cidr` | Address or CIDR of the hub, allowed on 6443 with `ufw`. Repeatable |
| `--k3s-version`, `--channel` | k3s version (`v1.33.1+k3s1`) or channel (`stable`, `latest`); stable by default |
| `--endpoint` | Public address of the API; the host by default |
| `--tls-san` | Other names of the certificate of the API. Repeatable |
| `--node-label` | Label of the node, `key=value`. Repeatable |
| `--traefik` | Keeps the Traefik of k3s; off by default, ports 80 and 443 go to the gateways of the platform |
| `--servicelb` | Keeps the ServiceLB of k3s; on by default |
| `--kubeconfig-out` | Where to write the kubeconfig; `~/.rmia/clusters/<host>.yaml` by default |
| `--wait` | How long to wait for the node; `5m` by default |

### `add node`

| Option | Effect |
|---|---|
| `--server-host` | Address of the k3s server, `host` or `host:port`. `--host` is the new node |
| `--node-label` | Label of the new node, `key=value`. Repeatable |
| `--wait` | How long to wait for each node; `5m` by default |

### `create cluster`

| Option | Effect |
|---|---|
| `--name` | Name of the cluster in the platform |
| `--kubeconfig` | Kubeconfig of an existing cluster. Without it, read from the host over SSH |
| `--endpoint` | Public address of the API; the host by default |
| `--alias`, `--description` | Name shown in the console, and what the cluster is for |
| `--provider`, `--region` | Who hosts the cluster and where it runs, shown on the runtime plane |

### `enable`, `disable`

| Option | Effect |
|---|---|
| `--cluster` | Name of the cluster |

### `install private-link`

| Option | Effect |
|---|---|
| `--file` | File of the link, `<environment>-<link>-wireguard.conf` or `-ipsec.conf` |
| `--psk-file` | IPsec: file holding the shared key agreed with the environment |
| `--name` | Name of the interface or connection on the host; the name of the link by default |

## Options of the project commands

| Option | Command | Effect |
|---|---|---|
| `--template <owner>/<name>` | `project create` | Template to start from, as `project templates` lists it; an empty project without it |
| `--description` | `project create` | Description of the project |
| `--dir` | `project create`, `project fetch` | Folder to write the files in, absent or empty; `./<name>` by default |
| `--no-fetch` | `project create` | Creates the project without writing its files |
| `--ref` | `project fetch` | Branch, tag or commit; the default branch otherwise |
| `--source`, `--query` | `project templates` | `all`, `custom`, `rmia` or `apache`, and words to search for |
| `--yes` | `project delete` | Confirms a deletion that cannot be undone |
| `--provider` | `project git-source set` | `managed`, `gitlab`, `github` or `gitea` |
| `--url`, `--group` | `project git-source set` | Address of the Git server, and the organization or group the projects live in |
| `--auth`, `--username` | `project git-source set` | `token` or `password`, and the user of the password |
| `--token-stdin` | `project git-source set` | Reads the token from the standard input; otherwise from `RMIA_GIT_TOKEN` |

`rmia` never writes over files: `project create` and `project fetch` refuse a folder that holds
files, before anything is created on the platform.

## Files on the workstation

| File | Content | Note |
|---|---|---|
| `~/.rmia/config.json` | Region, addresses of the platform, client id and scopes of the CLI, organization, its business units, business unit, environment | No secret |
| `~/.rmia/credentials.json` | Session tokens | Readable by you only; `rmia logout` deletes it |
| `~/.rmia/clusters/<host>.yaml` | Administrator kubeconfig of a cluster | Full rights on the cluster; keep it as an SSH key |
| `~/.ssh/known_hosts` | Key of each host accepted | A key that changes afterwards is refused |

`RMIA_HOME` moves the `~/.rmia` folder. Many `rmia` may run at once, agents included: the files are
changed under a lock and replaced whole, and the session is renewed by one of them. Agents that
do not share a business unit or an environment give `--business-unit` and `--env` on each command,
or each gets its own `RMIA_HOME`.

## Regions

| Region | Console | Sign-in | API |
|---|---|---|---|
| Default | `https://platform.rmia.io` | `https://auth.rmia.io` | `https://api.rmia.io` |
| `<region>` | `https://<region>.platform.rmia.io` | `https://<region>.auth.rmia.io` | `https://<region>.api.rmia.io` |

The CLI only needs the region: the console of the region gives the rest at `/api/cli`.

## Related pages

- [Install the rmia CLI and Sign In](/infra/tasks/install-the-rmia-cli)
- [Install k3s on a Server and Register It as a Runtime Plane](/infra/tasks/register-a-k3s-cluster)
- [Add a k3s Agent Node over WireGuard](/infra/tasks/add-a-k3s-node)
- [Install the Remote Side of a Private Link with rmia](/infra/tasks/install-the-remote-side-of-a-private-link)
- [Inspect the Application Behind a Part of an Environment](/infra/cli-tasks/inspect-the-application-of-an-environment-part)
- [Create a Project from a Template and Fetch Its Files](/infra/cli-tasks/create-and-fetch-a-project)
- [How the MCP Server of RMIA Platform Serves Agents](/infra/rmia-mcp-server)
- [Serve rmia Commands to a Local Agent over MCP](/infra/agent-tasks/serve-rmia-commands-to-a-local-agent)
