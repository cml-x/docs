---
title: Set the Number of Instances of an Integration
sidebar_position: 10
---

Run a fixed number of instances of an integration, or let the number follow its load.

## How it works

Replicas are identical instances behind the same service. Without autoscaling, the platform keeps running
the number given. With one, every restart (a deployment, a node drain) is an interruption: give two or more
to an integration that must stay up.

With autoscaling, the platform reads the average use of the instances and compares it with what each one reserves in
[Compute](/runtime/settings/compute). Above the target, instances are added, up to the highest number
given. When the use has stayed below the target for the whole waiting time, instances are removed, down to
the lowest number.

:::info[Measured against the reserved amount]
A target of 80% with 100m of CPU reserved per instance adds instances when they use 80m on average.
Raising **CPU Request** in Compute makes the integration grow later.
:::

## Prerequisites

- An [integration](/runtime/integrations), created and bound to an environment.

## Procedure

{/* screenshot: runtime-settings-scaling */}

1. In **Runtime Manager**, go to **Integrations** and open the integration.
2. In its **Overview**, open the **Scaling** tab.
3. Set **Replicas**, or turn on **Autoscaling** and set the lowest and highest number of instances and the targets.
4. Choose **Save changes**, then apply the integration when **Apply** opens.

## Parameters

| Field | What it is | Default |
|---|---|---|
| **Replicas** | The number of instances that run. Shown while **Autoscaling** is off. At least 1. | 1 |
| **Autoscaling** | Whether the number of instances follows the load. | Off |
| **Minimum replicas** | The number of instances kept running at all times. At least 1. | 2 |
| **Maximum replicas** | The most instances the integration may grow to. At least 1. | 5 |
| **CPU target** | The average CPU use to stay near, in percent of the reserved CPU. | 80 |
| **Memory target** | The same on memory, in percent of the reserved memory. With **No target**, memory does not count. | No target |
| **Wait Before Removing Instances** | The seconds the load must stay low before an instance is removed. | 300 |

## Behavior and limits

- With autoscaling on, **Replicas** is no longer used. It is used again when autoscaling is turned off.
- With both targets set, instances are added as soon as one of the two is exceeded.
- A new instance has to start before it helps. On a sudden rise, the instances already running take the
  load alone: size their memory and **Minimum replicas** for it.
- A Java runtime seldom gives memory back, so instances added on the memory target may never be removed.
- An integration whose only route starts on a schedule, every minute for example, runs as a scheduled job:
  its instance exists only while it works, so the number of instances does not apply to it.
- An integration that consumes a queue scales better on the depth of the queue: see
  [KEDA Autoscaler](/tutorial/scale#keda-autoscaler).

## See also

- [Set compute resources](/runtime/settings/compute)
- [Choose where an integration runs](/runtime/settings/affinity)
