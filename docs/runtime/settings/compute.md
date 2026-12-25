---
title: Set Compute Resources
sidebar_position: 4
---

Set the CPU and the memory of each instance of an integration.

## How it works

Requests are what an instance is guaranteed and what the scheduler reserves; limits are the most it may use. CPU above the limit is throttled; memory above the limit kills the container. The number of instances is set in
[Scaling](/runtime/settings/scaling).

## Prerequisites

- An [integration](/runtime/integrations), created and bound to an environment.

## Procedure

{/* screenshot: runtime-settings-compute */}

1. In **Runtime Manager**, go to **Integrations** and open the integration.
2. Choose **Add Capability**, then **Compute**.
3. Set the CPU and memory requests and limits.
4. Choose **Apply changes**.

## Parameters

| Field | What it is | Default |
|---|---|---|
| **CPU Request** | The CPU each instance is guaranteed. | 125m |
| **Memory Request** | The memory each instance is guaranteed. | 256Mi |
| **CPU Limit** | The most CPU an instance may use. | 1 |
| **Memory Limit** | The most memory an instance may use. Beyond it, the instance is stopped. | 512Mi |

## Behavior and limits

- Applying this setting restarts the integration; it does not rebuild its image.
- `1000m` is one core. Memory is written `128Mi`, `1Gi`.
- When an integration stopped for using too much memory restarts in a loop, raise the memory limit.

## See also

- [Integrations](/runtime/integrations): every setting at a glance
- [Set how many instances run](/runtime/settings/scaling)
