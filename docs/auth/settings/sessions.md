---
title: Auth Gateway Session Lifetime and Persistence
sidebar_position: 2
---

Set how long a session of the auth gateway lasts, and whether the auth gateway still knows the
tokens it issued and revoked after a restart.

## How it works

A session ends at the first of two times, which are its lifetime, counted from its start however much it is
used, and its idle timeout, counted from its last use.

By default the auth gateway keeps what it knows in memory only. After a restart it starts empty.
The tokens it issued stay valid until they expire, since APIs check them on their own, but it no
longer knows which ones were revoked. Turning **Keep data across restarts** on sets space aside
for that data, which then survives restarts.

:::warning[Revocation is lost without persistence]
With persistence off, the auth gateway forgets at each restart which tokens were revoked. Turn it
on when revoking a token must hold.
:::

## Prerequisites

- An [auth gateway](/auth/auth-gateway), created in the environment.

## Procedure

{/* screenshot: auth-gateway-settings-sessions */}

1. Open **API Manager**, go to **Auth Gateways** and open the auth gateway.
2. In its **Overview**, open the **Sessions** tab.
3. Set the lifetime and the idle timeout, then turn persistence on if needed.
4. Choose **Save changes**, then apply the auth gateway when **Apply** opens.

## Parameters

| Field | What it is | Default |
|---|---|---|
| **Session lifetime** | How long a session lasts, however much it is used, such as `1h`, `12h` or `7d`. | 1h |
| **Idle timeout** | How long a session survives without being used, such as `5m`, `30m` or `2h`. | 5m |
| **Keep data across restarts** | Keeps the tokens issued and the ones revoked when the auth gateway restarts. | Off |
| **Reserved space** | The space set aside for that data, used when keeping is on, written as a whole number followed by `Mi` or `Gi`. | 1Gi |

## Behavior and limits

- An idle timeout longer than the lifetime has no effect, because the lifetime ends the session first.
- **Reserved space** can be raised later, never lowered.

## See also

- [Auth gateway settings at a glance](/auth/auth-gateway#gateway-settings)
- [Auth gateway CPU and memory](/auth/settings/resources)
