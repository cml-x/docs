---
title: Gateway Instances, CPU and Memory
sidebar_position: 1
---

Set how many instances of a gateway run, and the CPU and memory each one is given.

## How it works

The instances of a gateway share its requests among them. Each instance is given two amounts of CPU and memory. The reserved amount is set aside for it whatever the
load. The maximum is the most it may use. Above its CPU maximum it slows down, above its memory
maximum it is stopped and started again, and the requests it was carrying are lost.

:::tip[Two instances for an API that must stay up]
With one instance, each restart of the gateway (a new version, a change of setting) interrupts
every API it carries until the instance is back.
:::

## Prerequisites

- A [gateway](/api-manager/gateway), created in the environment.

## Procedure

{/* screenshot: gateway-settings-resources */}

1. Open **API Manager**, go to **Gateways** and open the gateway.
2. In its **Overview**, open the **Resources** tab.
3. Set the number of instances, then the CPU and memory.
4. Choose **Save changes**, then apply the gateway when **Apply** opens.

## Parameters

| Field | What it is | Default |
|---|---|---|
| **Replicas** | The number of instances of the gateway. At least 1. | 2 |
| **CPU Request** | The CPU set aside for each instance. | 100m |
| **Memory Request** | The memory set aside for each instance. | 128Mi |
| **CPU Limit** | The most CPU an instance may use. Beyond it, the instance slows down. | 500m |
| **Memory Limit** | The most memory an instance may use. Beyond it, the instance is stopped and started again. | 256Mi |

## Behavior and limits

- `1000m` is one core, and `500m` half of one. Memory is written `128Mi`, `1Gi`.
- The reserved amount is at most the maximum. Reserving more than the environment can offer
  leaves the new instances waiting to start.
- When [autoscaling](/api-manager/gateway-settings/autoscaling) is set on the gateway, it decides
  the number of instances and **Replicas** is no longer used. CPU and memory still apply to each
  instance.
- An instance that keeps restarting under load has too little memory, so raise **Memory Limit**.

## See also

- [Add instances under load](/api-manager/gateway-settings/autoscaling)
- [Gateway settings at a glance](/api-manager/gateway#gateway-settings)
