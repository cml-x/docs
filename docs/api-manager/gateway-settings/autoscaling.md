---
title: Gateway Autoscaling on CPU and Memory Use
sidebar_position: 2
---

Add instances of a gateway when their CPU or memory use rises, and remove them when the load
falls back.

## How it works

The platform watches the average use of the gateway instances, measured against what each one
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
2. In its **Overview**, open the **Autoscaling** tab.
3. Set the lowest and highest number of instances, then the targets.
4. Choose **Save changes**, then apply the gateway when **Apply** opens.

## Parameters

| Field | What it is | Default |
|---|---|---|
| **Min Replicas** | The number of instances kept running at all times. At least 1. | 2 |
| **Max Replicas** | The most instances the gateway may grow to. At least 1. | 10 |
| **CPU Target (%)** | The average CPU use, in percent of the reserved CPU, above which instances are added. From 1 to 100. | 80 |
| **Memory Target (%)** | The same on memory, in percent of the reserved memory. Left empty, memory does not count. | Empty |
| **Scale-down Stabilization** | The seconds the load must stay low before an instance is removed. | 300 |

## Behavior and limits

- With autoscaling set, the number of instances in [Resources](/api-manager/gateway-settings/resources)
  is no longer used, and the gateway runs between **Min Replicas** and **Max Replicas**.
- With both targets set, instances are added as soon as one of the two is exceeded.
- **Max Replicas** is a ceiling on cost as well, since each instance takes its reserved CPU and memory.
- A short waiting time on bursty traffic makes the gateway add and remove instances over and over;
  keep a few minutes.

## See also

- [Gateway instances, CPU and memory](/api-manager/gateway-settings/resources)
- [Gateway settings at a glance](/api-manager/gateway#gateway-settings)
