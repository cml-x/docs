---
title: Join a Cluster to the Platform through an Outbound Tunnel
sidebar_position: 3
---

Register a cluster as a [runtime plane](/infra/runtime-planes) without opening its Kubernetes API
to the platform. The cluster registers by itself and opens a tunnel to the platform, on outgoing
connections. The platform then drives the cluster through that tunnel, and the kubeconfig of the
cluster never leaves your side.

## Use cases

- A cluster behind NAT or a firewall that accepts no incoming connection, in a data center, a
  plant or a private subnet of a cloud account.
- A security policy that forbids handing a kubeconfig with administrator rights to a third party.
- A cluster whose address changes.

When the platform can reach the API of the cluster and you accept to give its kubeconfig, use
[Install k3s on a Server and Register It as a Runtime Plane](/infra/tasks/register-a-k3s-cluster).
Both ways give the same runtime plane, with the same targets, environments and base.

## How the two ways differ

| | `rmia cluster create` | `rmia cluster join` |
|---|---|---|
| Who opens the connection | the platform, to port 6443 of the cluster | the cluster, to the platform |
| Incoming port on your side | 6443, from the hub only | none |
| Kubeconfig | stored by the platform | stays with you |
| What the platform holds | the kubeconfig | a token of a service account of the cluster, valid 30 days, which it renews through the tunnel |
| Installed on the cluster | nothing but the base | an agent, then the base |

The console and the CLI tell how a registered cluster is connected. The card and the page of the
cluster show **Direct** or **Tunnel**, `rmia cluster list` has a `CONNECTION` column, and
`rmia cluster status` starts with the same line.

## Prerequisites

- The CLI installed and signed in, with a business unit chosen:
  [Install the rmia CLI and Sign In](/infra/tasks/install-the-rmia-cli).
- A platform that accepts joins. The command says so at once when it does not.
- One way to act on the cluster, from your workstation:
  - SSH access to a k3s server of the cluster, such as one installed with
    `rmia remote cluster init`. The commands run `k3s kubectl` on the server.
  - Or the kubeconfig of any Kubernetes, with the rights of an administrator of the cluster. It is
    read on your workstation and sent nowhere.
- From the cluster, outgoing TLS connections to the two addresses of the platform, the
  registration and the tunnel. The platform team gives them. A proxy that ends TLS on the way
  breaks both, because the cluster checks the certificates of the platform itself.

| Port | Direction | Why |
|---|---|---|
| The two addresses of the platform | Out, from the cluster | Registration, then the tunnel the platform drives the cluster through |
| 80/tcp, 443/tcp | In, from the internet | Gateways of the platform, when the cluster exposes integrations or APIs |

## Procedure

1. On a new server, install k3s. No address of the hub is needed, since port 6443 stays closed.

   ```sh
   rmia remote cluster init --host 198.51.100.7 --user ubuntu --ssh-key ~/.ssh/server.pem
   ```

   Skip this step for a cluster that already runs.

2. Join the cluster.

   ```sh
   rmia cluster join --name paris-1 --alias "Paris 1"
   ```

   Without `--kubeconfig`, the command acts over SSH on the current server of `rmia remote use`,
   or on the one of `--host`. On another Kubernetes, give its kubeconfig:

   ```sh
   rmia cluster join --name lyon-1 --kubeconfig ~/.kube/lyon.yaml
   ```

   The command
   - opens the join in the platform, which answers with a token that registers this name only,
     for one hour;
   - installs the agent on the cluster, in the namespaces `open-cluster-management` and
     `open-cluster-management-agent`, with that token;
   - creates the service account `kubevela-hub` in `kube-system`, bound to `cluster-admin`, which
     the platform acts with;
   - follows the join and prints each state.

   | State | Meaning |
   |---|---|
   | `registering` | The platform waits for the registration of the cluster. Only a registration made with the token of this join is accepted |
   | `connecting` | The cluster is accepted and opens its tunnel |
   | `ready` | The platform reached the cluster through the tunnel and recorded it |

   It ends by printing the cluster, its labels and the state of its base.

3. Wait for the base of the cluster, as for any cluster.

   ```sh
   rmia cluster status paris-1
   ```

   The cluster is ready when the line `Base of paris-1` says `ready`.

4. In the console, open **Targets › Create target**. The cluster is listed among the runtime
   planes of the business unit.

## Join for the whole organization

```sh
rmia cluster join --name shared-1 --org <organization id>
```

Every business unit of the organization can then create targets on the cluster. This needs the
rights of an administrator of the organization.

## A join that does not end

The command follows the join for ten minutes (`--timeout`), then gives the hand back. The join
stays open.

- Run the same command again to take it up. The platform gives a new token and the agent is
  applied again.
- `registering` that lasts means the cluster does not reach the registration address. Read the
  agent on the cluster:

  ```sh
  rmia remote kubectl get klusterlet klusterlet -o yaml
  rmia remote kubectl logs -n open-cluster-management-agent deploy/klusterlet-agent --tail 50
  ```

- `connecting` that lasts means the cluster does not reach the tunnel address.
- Give up the join with `--cancel`. The platform forgets the cluster; what the command installed
  on the cluster stays.

  ```sh
  rmia cluster join --name paris-1 --cancel
  ```

## Behavior and limits

- The platform acts on the cluster with the rights of `cluster-admin`, as it does with a
  kubeconfig. What changes is who holds the credential and who opens the connection.
- The token the platform holds is valid 30 days. The platform asks the cluster for the next one
  through the tunnel before it ends. Delete the service account `kubevela-hub` on the cluster to
  cut the platform off at once.
- A cluster whose tunnel is closed shows **Unreachable** in the console and in
  `rmia cluster list`. What runs on it keeps running; the platform deploys nothing there until
  the agent connects again, which it does by itself.
- A name being joined is reserved for the business unit or the organization that opened the join.
- `rmia cluster delete` removes the cluster from the platform, and its agent then closes the
  tunnel. To remove the agent from the cluster as well, delete the `Klusterlet` named
  `klusterlet`, then the two namespaces.
- The name and the way a joined cluster is reached cannot be changed. Remove it and join it again
  under another name.

## Related pages

- [Install k3s on a Server and Register It as a Runtime Plane](/infra/tasks/register-a-k3s-cluster)
- [Check, Upgrade or Remove a Registered Cluster](/infra/tasks/check-upgrade-or-remove-a-cluster)
- [Runtime Planes and BYOC](/infra/runtime-planes)
- [rmia CLI Command Reference](/infra/rmia-cli)
