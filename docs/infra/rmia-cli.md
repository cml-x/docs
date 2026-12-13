---
title: rmia CLI Reference
sidebar_position: 5
---

`rmia` is the command line of the platform for servers you operate. It installs k3s and the
remote side of private links over SSH, and registers clusters with the platform under your
organization or a business unit. Source and releases are in
[cml-x/rmia-cli](https://github.com/cml-x/rmia-cli).

## Commands

| Command | What it does |
|---|---|
| `rmia login` | Signs in from the browser (authorization code with PKCE), records the organization, prints who you are |
| `rmia logout` | Deletes the session of this workstation |
| `rmia whoami` | Prints the user, the region, the organization and the business unit |
| `rmia set-bu <business unit>` | Records the business unit, by name or id, after checking it belongs to your organization |
| `rmia config init` | Writes the region in `~/.rmia/config.json`; the install script runs it |
| `rmia config show` | Prints `~/.rmia/config.json` |
| `rmia install k3s` | Installs a k3s server over SSH and writes its kubeconfig |
| `rmia add node` | Joins a host to a k3s server as an agent, over WireGuard |
| `rmia create cluster` | Registers a cluster with the platform |
| `rmia enable <addon>`, `rmia disable <addon>` | Adds the cluster to a service of the platform, such as `otel`, or removes it |
| `rmia install private-link` | Installs the remote side of a private link from the file of the console |
| `rmia version` | Prints the version |

## Options

### Sign-in

| Option | Command | Effect |
|---|---|---|
| `--no-browser` | `login` | Device code, confirmed from another device |
| `--callback-port` | `login` | Local port the browser comes back to; 53682, the one registered with the platform |
| `--issuer`, `--api-url`, `--client-id` | `login` | Sign in elsewhere than the region of `config.json` |
| `--region`, `--client-id` | `config init` | Region of the platform, and client id of the CLI when `rmia` does not know it |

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
| `--kubeconfig` | Kubeconfig of the cluster. Without it, read from the host over SSH |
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

## Files on the workstation

| File | Content | Note |
|---|---|---|
| `~/.rmia/config.json` | Region, addresses of the platform, client id of the CLI, organization, business unit | No secret |
| `~/.rmia/credentials.json` | Session tokens | Readable by you only; `rmia logout` deletes it |
| `~/.rmia/clusters/<host>.yaml` | Administrator kubeconfig of a cluster | Full rights on the cluster; keep it as an SSH key |
| `~/.ssh/known_hosts` | Key of each host accepted | A key that changes afterwards is refused |

`RMIA_HOME` moves the `~/.rmia` folder.

## Regions

| Region | Console | Sign-in | API |
|---|---|---|---|
| Default | `https://platform.rmia.io` | `https://auth.rmia.io` | `https://api.rmia.io` |
| `<region>` | `https://<region>.platform.rmia.io` | `https://<region>.auth.rmia.io` | `https://<region>.api.rmia.io` |

## Related pages

- [Install the rmia CLI and Sign In](/infra/tasks/install-the-rmia-cli)
- [Install k3s on a Server and Register It as a Runtime Plane](/infra/tasks/register-a-k3s-cluster)
- [Add a k3s Agent Node over WireGuard](/infra/tasks/add-a-k3s-node)
- [Install the Remote Side of a Private Link with rmia](/infra/tasks/install-the-remote-side-of-a-private-link)
