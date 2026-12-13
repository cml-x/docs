---
title: Auth Gateway Log Level
sidebar_position: 4
---

Set how much the auth gateway writes to its logs.

## How it works

The auth gateway writes one of three levels of detail.

| Level | What it writes |
|---|---|
| **Info** | Normal operation. |
| **Debug** | The detail of each request. |
| **Trace** | Everything, in very large volumes. |

:::warning[Trace is for one investigation]
Turn **Trace** on to work out why one request is refused, then back to **Info**, because left on, it
fills the log storage.
:::

## Prerequisites

- An [auth gateway](/auth/auth-gateway), created in the environment.

## Procedure

{/* screenshot: auth-gateway-settings-logging */}

1. Open **API Manager**, go to **Auth Gateways** and open the auth gateway.
2. In its **Overview**, open the **Logging** tab.
3. Choose the level.
4. Choose **Save changes**, then apply the auth gateway when **Apply** opens.

## Parameters

| Field | What it is | Default |
|---|---|---|
| **Log Level** | Info, Debug or Trace. | Info |

## Behavior and limits

- Changing the level restarts the auth gateway. Without
  [persistence](/auth/settings/sessions), it forgets the tokens it revoked.

## See also

- [Auth gateway settings at a glance](/auth/auth-gateway#gateway-settings)
- [Logs](/monitoring/logs)
