---
title: Number of Gateway Instances and Autoscaling
sidebar_position: 2
---

Set how many instances of a gateway run, or let that number follow their CPU and memory use.

## How it works

The instances of a gateway share its requests among them. Their number is fixed while
**Autoscaling** is off, and follows the load once it is on.

:::tip[Two instances for an API that must stay up]
With one instance, each restart of the gateway (a new version, a change of setting) interrupts
every API it carries until the instance is back.
:::

With autoscaling on, the platform watches the average use of the gateway instances, measured against what each one
has set aside in [Resources](/api-manager/gateway-settings/resources). When that average goes
above the target, instances are added, up to the highest number given. When it stays below the
target, instances are removed, down to the lowest number, but only once the load has been low for
the whole waiting time, so that an instance added for a burst is still there for the next one.

:::info[Measured against the reserved amount]
A target of 80% with 100m of CPU reserved per instance adds instances when they use 80m on
average. Raising **CPU Request** in Resources makes the gateway grow later.
:::

## Prerequisites

- A [gateway](/api-manager/gateway), created in the environment.

## Procedure

{/* screenshot: gateway-settings-autoscaling */}

1. Open **API Manager**, go to **Gateways** and open the gateway.
2. In its **Overview**, open the **Scaling** tab.
3. Set the number of instances. To let it follow the load, turn **Autoscaling** on, then set the
   lowest and highest number and the targets.
4. Choose **Save changes**, then apply the gateway when **Apply** opens.

## Parameters

| Field | What it is | Default |
|---|---|---|
| **Replicas** | The number of instances, while autoscaling is off. At least 1. | 2 |
| **Autoscaling** | Lets the number of instances follow their load. The fields below appear once it is on. | Off |
| **Min Replicas** | The number of instances kept running at all times. At least 1. | 2 |
| **Max Replicas** | The most instances the gateway may grow to. At least 1. | 10 |
| **CPU Target (%)** | The average CPU use, in percent of the reserved CPU, above which instances are added. With **No target**, CPU does not count. | 80 |
| **Memory Target (%)** | The same on memory, in percent of the reserved memory. With **No target**, memory does not count. | 80 |
| **Scale-down Stabilization** | The seconds the load must stay low before an instance is removed. | 300 |

## Behavior and limits

- With autoscaling on, **Replicas** is no longer used, and the gateway runs between **Min Replicas**
  and **Max Replicas**.
- With both targets set, instances are added as soon as one of the two is exceeded. With neither,
  the gateway follows its CPU at 80%.
- A gateway seldom gives memory back, so the instances added for it may stay. Choose **No target**
  to follow the CPU only.
- **Max Replicas** is a ceiling on cost as well, since each instance takes its reserved CPU and memory.
- A short waiting time on bursty traffic makes the gateway add and remove instances over and over;
  keep a few minutes.

## See also

- [Gateway CPU and memory](/api-manager/gateway-settings/resources)
- [Gateway settings at a glance](/api-manager/gateway#gateway-settings)
