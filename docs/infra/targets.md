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

In **Environment Manager**, go to **Targets**, then **Create target**.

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

## Target page

{/* screenshot: infra-target-preparation */}

The page of a target shows which cluster and which region it is in. Use it to confirm where an environment really runs.

| Element | Content |
|---|---|
| **Identity** | Name, alias, business unit, creation and update dates |
| **Cluster** | Name, type, **Region**, **API Server** |
| **Preparation** | On a cluster of your own, whether it can run environments, with the state of each part. See [Check, Upgrade or Remove a Registered Cluster](/infra/tasks/check-upgrade-or-remove-a-cluster) |
| **Physical location** | The region of the runtime plane |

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
