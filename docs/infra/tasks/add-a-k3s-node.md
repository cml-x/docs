---
title: Add a k3s Agent Node over WireGuard
sidebar_position: 3
---

Add a second server to a k3s cluster installed with `rmia remote cluster init`, as an agent node. The two
servers may be at different providers, since the traffic between their pods is encrypted with WireGuard.

## Use cases

- Give a runtime plane more CPU and memory without replacing its server.
- Spread the replicas of an integration over two servers, labelled by zone.
- Add a node at another provider or in another data center.

## Prerequisites

- A cluster installed with [rmia remote cluster init](/infra/tasks/register-a-k3s-cluster).
- A second Linux server with systemd and a public IP address, reached with the same SSH user and
  key as the first. Its host name must differ from the one of the first server.
- These ports open between the two servers in the firewall of the provider. `rmia` opens them in
  `ufw` on both.

| Port | Between | Why |
|---|---|---|
| 6443/tcp | New node → first server | The agent joins the API of k3s |
| 10250/tcp | Both ways | Kubelet, for logs, exec and metrics |
| 51820/udp, 51821/udp | Both ways | WireGuard, IPv4 and IPv6, for the traffic between pods |

## Procedure

```sh
rmia remote server add --host 198.51.100.8 --node-label zone=b
```

The first server is the current one, the server `rmia remote cluster init` installed last, or the
one of `rmia remote use`; another one is given with `--server-host`. The new host is reached with
the user and key of the first server, unless `--user` and `--ssh-key` say otherwise.

In order, `rmia`

1. checks both hosts, and that the new one does not carry the name of the first;
2. loads the WireGuard kernel module on both;
3. opens with `ufw` port 6443 towards the first server, 10250 and 51820-51821/udp both ways, then
   checks that the new host reaches the API of the first;
4. switches the network of the pods to WireGuard (`flannel-backend: wireguard-native`, set on the
   server only). The first time, k3s restarts once on the first server;
5. installs the k3s agent at the version of the server. The join token goes from one server to the
   other through SSH and never appears on a command line;
6. waits for the node to be `Ready`, five minutes at most (`--wait`), and sets its labels.

Nothing changes on the platform side, where the cluster registered earlier now has one more node.

## Behavior and limits

- Run the command again to repair a node that did not join; what is in place is kept.
- The new node is an agent. The cluster keeps a single server, whose loss stops the API.
- Upgrade k3s on the server before the agents. An agent never runs a version newer than its server.
- `--server-host` accepts `host:port` when SSH listens on another port.

## Related pages

- [Install k3s on a Server and Register It as a Runtime Plane](/infra/tasks/register-a-k3s-cluster)
- [rmia CLI Command Reference](/infra/rmia-cli)
