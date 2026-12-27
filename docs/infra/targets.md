---
title: Target Reference
sidebar_position: 1.7
---

A **target** is a namespace on a [runtime plane](/infra/runtime-planes), reserved for a business
unit. It is the unit an [environment](/infra/environments) is bound to. The target says *which
cluster and which namespace*, and the environment says *which stage and which services*.

![Control plane, runtime planes, targets and environments](/img/infra/runtime-planes.drawio.png)

Rationale: [Why targets exist](/infra/getting-start#why-targets-exist).

## Create a target

{/* screenshot: infra-create-target */}

In **Environment Manager**, go to **Targets**, then **Create target**. The same button on the page of a
cluster opens the form with that cluster selected.

1. **Identity**: an alias and a description. Mention the region, the kind of workloads and the
   constraints of the target.
2. **Cluster**: select the runtime plane. Each one is listed with its provider, its region and
   its health; only a healthy one can be selected.

## Target Parameters

| Field | What it is |
|---|---|
| **Alias** | The name of the target |
| **Description** | Free text |
| **Cluster** | The runtime plane that hosts the target, managed or your own cluster |
| **Namespace** | The namespace on that cluster. Left empty, one is created for the target |

## Clusters and targets page

**Targets** opens on two galleries, searched together.

| Gallery | Content |
|---|---|
| **Clusters** | The runtime planes the business unit can use, eight per page, with their status, region and number of targets. A cluster opens its page: its details, its preparation, and its targets |
| **Targets of all clusters** | The targets of the business unit, whatever their cluster. The star of a target marks it as a favorite: favorites come first, and the **Favorites** filter shows them alone |

Favorites are kept in the browser, one list per business unit. Another browser, or another user, has its own.

**Add a cluster**, the last card of the gallery, opens a guide with the `rmia` commands to run, for a new server or for
a Kubernetes cluster that already runs. The full procedure is in
[Install k3s on a Server and Register It as a Runtime Plane](/infra/tasks/register-a-k3s-cluster).

## Target page

{/* screenshot: infra-target-preparation */}

The page of a target shows which cluster and which region it is in. Use it to confirm where an environment really runs.

| Element | Content |
|---|---|
| **Details** | Name, type, business unit, creation and update dates |
| **Cluster** | Name, status, **Region**, provider, and a link to the page of the cluster |
| **Preparation** | On a cluster of your own, whether it can run environments, with the state of each part. See [Check, Upgrade or Remove a Registered Cluster](/infra/tasks/check-upgrade-or-remove-a-cluster) |
| **Labels** | Adding a label to the target |

**Delete target** is in the header of the page.

## Targets across clusters and regions

A business unit creates as many targets as it needs, on any mix of runtime planes:

| Target | Runtime plane | Used by environment |
|---|---|---|
| `dev` | Managed, Europe | `development` |
| `prod-eu` | Managed, Europe | `production` |
| `prod-us` | Managed, North America | `production-us` |
| `onprem` | Your cluster, data center | `production-onprem` |

## Behavior and limits

- A target is created on a managed cluster, open to every organization, or on a cluster
  registered for its business unit or for its whole organization. A request that names any other cluster is refused.
- Labels that start with `rmia.io/` are reserved for the platform: adding one to a target is refused.
- A target belongs to one runtime plane and cannot be moved. Create a new target and rebind the
  environment.
- By default a target backs one environment. See
  [Target binding](/infra/environments#target-binding).
- Deleting a target is refused while an environment is bound to it.
