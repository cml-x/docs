---
title: Runtime Planes and BYOC
sidebar_position: 1.5
---

A **runtime plane** is a Kubernetes cluster on which the platform runs workloads. The control
plane deploys to runtime planes and observes them; the traffic of your integrations and APIs
stays on the runtime plane and never crosses the control plane.

## Two kinds of runtime plane

What differs between the two kinds is who operates the cluster and where it runs. What you do in the console is the same.

| | Managed runtime plane | Your cluster (BYOC) |
|---|---|---|
| Operated by | The platform | You |
| Runs in | Regions offered by the platform | Your public cloud account, private cloud or data center |
| Kubernetes upgrades, nodes, capacity | Platform | You |
| Data location and network perimeter | The region of the plane | Yours |
| Targets, environments, deployments | Identical | Identical |

Once a cluster is a runtime plane, its provider, its distribution and its location no longer
matter to what you deploy, and the console shows them for information.

## Attributes of a runtime plane

{/* screenshot: infra-runtime-plane-card */}

A runtime plane is shown as a card when you choose where to create a target. These attributes help you pick the right one.

| Attribute | Content |
|---|---|
| Name, description | Identification |
| **Provider** | The cloud or infrastructure provider |
| **Region** | The physical location |
| Status | **Healthy** or not, with the reason |
| **API Server** | The address of its Kubernetes API |
| **Dashboard** | A link to its dashboard, when it has one |
| Labels | Free key-value pairs; `region` is read from them |

A target can only be created on a **healthy** runtime plane.

## Choosing where a workload runs

The runtime plane is chosen through the target of the environment. These are the usual reasons to prefer one over another.

| Constraint | Choice |
|---|---|
| Latency to users or to the systems called | A runtime plane in the closest region |
| Data residency, sector regulation | A runtime plane in the required jurisdiction, or BYOC |
| Systems reachable only from a private network | BYOC inside that network, or a managed plane with a [private link](/infra/private-links) |
| Existing cloud commitment, own cost control | BYOC in your account |
| Nothing to operate | Managed runtime plane |

## Bring Your Own Cluster (BYOC)

BYOC lets you run environments on a cluster that you own and operate, while managing them from the same console as any other environment.

### What connecting a cluster does

A cluster is connected with a name and its **kubeconfig**. The platform registers it as a runtime
plane, checks its health and installs its base: Flux, Envoy Gateway, the CRDs of Camel K, and the
operators of the configurations and of the logs. From then on it deploys into the namespaces of the
targets you create on it. Nothing runs in the namespace of a target until an environment bound to it
activates a service.

On a server of your own (VPS, EC2 instance, VM), the [rmia CLI](/infra/rmia-cli) installs k3s
over SSH and registers the cluster in two commands. See
[Install k3s on a Server and Register It as a Runtime Plane](/infra/tasks/register-a-k3s-cluster).

A cluster the platform cannot reach, or whose kubeconfig must stay with you, joins by itself: it
registers and opens a tunnel to the platform, on outgoing connections only. See
[Join a Cluster to the Platform through an Outbound Tunnel](/infra/tasks/join-a-cluster-through-a-tunnel).

### Requirements

- A Kubernetes API reachable from the control plane, or, for a cluster that joins by itself,
  outgoing TLS connections from the cluster to the registration and tunnel addresses of the
  platform.
- A kubeconfig whose identity may create namespaces, CRDs and cluster-wide roles, which the base
  needs, and the resources of the environment services. A cluster that joins by itself gives the
  platform a service account with those rights instead.
- Outbound HTTPS access from the cluster to the platform, to read the configurations and to send
  the logs, metrics and traces.
- Outbound access from the cluster to the container registry and the Maven repositories the
  [RMIA Integration Engine](/infra/integration-engine) is configured with.
- For gateways exposed in **Public** or **Private** mode, a load balancer implementation on the
  cluster.
- A default storage class, for [persistent volumes](/runtime/storages) and persistent log
  buffers.

### What stays under your control

- The kubeconfig can be scoped and rotated; removing the cluster from the platform stops every
  deployment to it.
- Nodes, upgrades, capacity, backups and network policy of the cluster outside the namespaces of
  the targets.

### Removing a runtime plane

`rmia cluster delete` disconnects it. The platform refuses while the cluster still holds targets, and
nothing is removed from your servers.
[Check, Upgrade or Remove a Registered Cluster](/infra/tasks/check-upgrade-or-remove-a-cluster) gives
the order to follow and how to clean the server.

## Related pages

- [Targets](/infra/targets)
- [Environments](/infra/environments)
- [Private Links](/infra/private-links)
- [rmia CLI Command Reference](/infra/rmia-cli)
