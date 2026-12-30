---
title: Install k3s on a Server and Register It as a Runtime Plane
sidebar_position: 2
---

Install a single-node k3s on a server you rent or own, then register it with the platform as a
[runtime plane](/infra/runtime-planes) of your business unit, or of your whole organization, so
that targets and environments can be created on it.

## Use cases

- Run environments on a VPS, an EC2 instance or a VM of your data center, with the same console as
  the managed runtime planes.
- Keep the data and the traffic of an environment in a jurisdiction or a network of your choice.
- Give every business unit of the organization the same cluster.

## Prerequisites

- The CLI installed and signed in, with a business unit chosen:
  [Install the rmia CLI and Sign In](/infra/tasks/install-the-rmia-cli).
- A Linux server with systemd (Ubuntu, Debian, RHEL and derivatives) and a public IP address.
- SSH access by key, as `root` or as a user with `sudo` without password. On EC2, `ubuntu` or
  `ec2-user` with the key pair of the instance. Without a key of your own, `rmia remote init` makes
  one and prints the public key to add to `~/.ssh/authorized_keys` on the server; the commands of
  `rmia remote` then use it when `--ssh-key` is not given.
- The address of the hub of the platform, given by the platform team, to allow on port 6443.
- These ports open in the firewall of the provider (security group, VPS firewall). `rmia` only
  sets `ufw` on the server itself.

| Port | From | Why |
|---|---|---|
| 22/tcp | Your workstation | SSH, for every command of `rmia` that acts on the server |
| 6443/tcp | The hub only | Kubernetes API, through which the platform drives the cluster |
| 80/tcp, 443/tcp | Internet | Gateways of the platform, when the cluster exposes integrations or APIs |

Never open 6443 to the internet. For that reason, `rmia` does not test the API from your
workstation; the hub does it when the cluster is registered.

## Procedure

1. Install k3s.

   ```sh
   rmia remote cluster init --host 198.51.100.7 --user ubuntu --ssh-key ~/.ssh/server.pem \
     --hub-cidr 203.0.113.10/32
   ```

   The first time, `rmia` refuses the server because its key is not in `~/.ssh/known_hosts`.
   Compare the fingerprint it prints with the one of your provider, then run the command again
   with `--accept-new-host`.

   On the server, `rmia` then
   - checks the system, the architecture, the CPUs, the memory and the free disk;
   - writes `/etc/rancher/k3s/config.yaml` with the public address in the certificate of the API
     (`tls-san`) and the labels of `--node-label`. The Traefik of k3s is kept: it publishes the
     gateways of the platform on ports 80 and 443. `--traefik=false` leaves it out, and a public
     gateway then has no way in;
   - downloads `https://get.k3s.io`, prints its sha256 and runs it as a server, at
     `--k3s-version` or `--channel`, the stable channel otherwise;
   - allows the hub on 6443 with `ufw`, when `ufw` is installed;
   - waits for the node to be `Ready`, five minutes at most (`--wait`).

   It finally writes the kubeconfig of the cluster, on the public address, to
   `~/.rmia/clusters/198.51.100.7.yaml` on your workstation, and makes the server the current one:
   the next `rmia remote` commands act on it without `--host`. The API of the cluster is open to
   the hub only, so `kubectl` runs on the server, over SSH:

   ```sh
   rmia remote kubectl get node
   ```

2. Register the cluster.

   ```sh
   rmia cluster create --name paris-1 --kubeconfig ~/.rmia/clusters/198.51.100.7.yaml \
     --provider ovh --region eu-west
   ```

   The card of the cluster in the console shows its region with a flag. The platform knows the
   region codes of AWS, so `eu-west-3` is shown as "Europe (Paris)" with the French flag. For a region
   of your own, start with the two-letter code of the country, such as `fr-par`. Any other name is
   shown without a flag.

   The platform checks your rights on the business unit, sets the labels `rmia.io/org` and
   `rmia.io/business-unit` itself, and the hub joins the cluster on port 6443. If the port is
   closed to the hub, the error shows here.

3. Wait for the base of the cluster, the components its environments rely on. The platform installs
   it by itself, in a few minutes.

   ```sh
   rmia cluster status paris-1
   ```

   The cluster is ready when the line `Base of paris-1` says `ready`.
   [Check, Upgrade or Remove a Registered Cluster](/infra/tasks/check-upgrade-or-remove-a-cluster)
   lists what is installed and what to do after a failure.

4. In the console, open **Targets › Create target**. The cluster is listed among the runtime
   planes of the business unit once it is healthy. The other business units do not see it.

## Register for the whole organization

```sh
rmia cluster create --name shared-1 --kubeconfig ~/.rmia/clusters/198.51.100.7.yaml --org <organization id>
```

The cluster then carries the label `rmia.io/org` without `rmia.io/business-unit`, and every business
unit of the organization can create targets on it. This needs the rights of an administrator of the
organization, who also upgrades its base and removes it.

## Behavior and limits

- Every command can be run again, and what is in place is kept. Running `remote cluster init` again with
  other options rewrites `config.yaml` and runs the k3s script again, which restarts k3s.
- `cluster create` takes the kubeconfig only and never reaches the server: run it where the
  kubeconfig is, the machine that ran `remote cluster init` or one you copied it to.
- A cluster shared by every organization is declared by the platform only, never from the CLI.
- The kubeconfig in `~/.rmia/clusters/` gives full rights on the cluster. Keep it as you keep an
  SSH key.

## Related pages

- [Check, Upgrade or Remove a Registered Cluster](/infra/tasks/check-upgrade-or-remove-a-cluster)
- [Add a k3s Agent Node over WireGuard](/infra/tasks/add-a-k3s-node)
- [Runtime Planes and BYOC](/infra/runtime-planes)
- [Target Reference](/infra/targets)
- [rmia CLI Command Reference](/infra/rmia-cli)
