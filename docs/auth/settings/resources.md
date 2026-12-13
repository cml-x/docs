---
title: Auth Gateway CPU and Memory
sidebar_position: 3
---

Set the CPU and memory the auth gateway is given.

## How it works

The auth gateway is given two amounts of CPU and memory. The reserved amount is set aside for it
whatever the load. The maximum is the most it may use. Above its CPU maximum it slows down and
answers later, above its memory maximum it is stopped and started again.

## Prerequisites

- An [auth gateway](/auth/auth-gateway), created in the environment.

## Procedure

{/* screenshot: auth-gateway-settings-resources */}

1. Open **API Manager**, go to **Auth Gateways** and open the auth gateway.
2. In its **Overview**, open the **Resources** tab.
3. Set the CPU and memory.
4. Choose **Save changes**, then apply the auth gateway when **Apply** opens.

## Parameters

| Field | What it is | Default |
|---|---|---|
| **CPU Request** | The CPU set aside for the auth gateway, such as `50m` or `0.5`. | 50m |
| **Memory Request** | The memory set aside for it, such as `64Mi` or `128Mi`. | 64Mi |
| **CPU Limit** | The most CPU it may use. Beyond it, it slows down. | 1 |
| **Memory Limit** | The most memory it may use. Beyond it, it is stopped and started again. | 256Mi |

## Behavior and limits

- `1000m`, or `1`, is one core. Memory is written `64Mi`, `1Gi`.
- The reserved amount is at most the maximum.
- A restart for lack of memory loses what the auth gateway knows, unless
  [persistence](/auth/settings/sessions) is on.
- Applying a change restarts the auth gateway.

## See also

- [Session lifetime and persistence](/auth/settings/sessions)
- [Auth gateway settings at a glance](/auth/auth-gateway#gateway-settings)
