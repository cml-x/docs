---
title: Gateway CPU and Memory
sidebar_position: 1
---

Set the CPU and memory each instance of a gateway is given.

## How it works

Each instance is given two amounts of CPU and memory. The reserved amount is set aside for it
whatever the load. The maximum is the most it may use. Above its CPU maximum it slows down, above its memory
maximum it is stopped and started again, and the requests it was carrying are lost.

## Prerequisites

- A [gateway](/api-manager/gateway), created in the environment.

## Procedure

{/* screenshot: gateway-settings-resources */}

1. Open **API Manager**, go to **Gateways** and open the gateway.
2. In its **Overview**, open the **Resources** tab.
3. Set the CPU and memory.
4. Choose **Save changes**, then apply the gateway when **Apply** opens.

## Parameters

| Field | What it is | Default |
|---|---|---|
| **CPU Request** | The CPU set aside for each instance. | 100m |
| **Memory Request** | The memory set aside for each instance. | 128Mi |
| **CPU Limit** | The most CPU an instance may use. Beyond it, the instance slows down. | 500m |
| **Memory Limit** | The most memory an instance may use. Beyond it, the instance is stopped and started again. | 256Mi |

## Behavior and limits

- `1000m` is one core, and `500m` half of one. Memory is written `128Mi`, `1Gi`.
- The reserved amount is at most the maximum. Reserving more than the environment can offer
  leaves the new instances waiting to start.
- The number of instances is set in [Scaling](/api-manager/gateway-settings/autoscaling). These
  amounts apply to each instance.
- An instance that keeps restarting under load has too little memory, so raise **Memory Limit**.

## See also

- [Number of instances and autoscaling](/api-manager/gateway-settings/autoscaling)
- [Gateway settings at a glance](/api-manager/gateway#gateway-settings)
