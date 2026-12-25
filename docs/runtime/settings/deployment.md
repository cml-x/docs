---
title: Set the Deployment Strategy of an Integration
sidebar_position: 11
---

Choose how the running instances of an integration are replaced when a new version or a new setting is
deployed, and how long a new instance has to be ready.

## How it works

Each deployment starts new instances and stops the former ones. With the progressive strategy, up to a
quarter of the instances more may start, and up to a quarter may be missing, until all are replaced. With
three instances or fewer, a new one is ready before a former one stops. With the other strategy, every
instance stops first, then the new ones start.

The deployment is declared failed when it makes no progress for the time given.

:::warning[Stopping first interrupts the integration]
With **Stop them all, then start the new ones**, nothing answers while the new instances start. An API
refuses its callers meanwhile.
:::

## Prerequisites

- An [integration](/runtime/integrations), created and bound to an environment.

## Procedure

{/* screenshot: runtime-settings-deployment */}

1. In **Runtime Manager**, go to **Integrations** and open the integration.
2. In its **Overview**, open the **Deployment** tab.
3. Choose the replacement of the instances, and the time they have to start.
4. Choose **Save changes**, then apply the integration when **Apply** opens.

## Parameters

| Field | What it is | Default |
|---|---|---|
| **Replacement of the Instances** | `strategy`: `RollingUpdate`, progressively, or `Recreate`, every instance stopped first. | Progressively |
| **Time to Start** | `progressDeadlineSeconds`: the seconds the deployment may go without progress before it is declared failed. | 60 |

## Behavior and limits

- Stop every instance first when two versions must not work at the same time, as with an integration that
  reads files from a directory or keeps its state on a volume only one instance may use.
- The setting acts on your deployments. The maintenance of the cluster follows the disruption budget of
  [Scaling](/runtime/settings/scaling).
- An integration last deployed before this setting existed must be deployed once more, progressively, before
  its instances can be stopped first. Otherwise the deployment is refused with
  `may not be specified when strategy type is 'Recreate'`.
- It does not set how many instances run: see [Scaling](/runtime/settings/scaling).
- The [startup check](/runtime/settings/health-probes) restarts an instance that is not ready after
  120 seconds. A longer time here does not change that.

## See also

- [Scale an integration on its load](/runtime/settings/scaling)
- [Configure health probes](/runtime/settings/health-probes)
