---
title: Client Lists Read by an Auth Gateway
sidebar_position: 1
---

Choose the lists of clients an auth gateway reads. The applications in them are the ones allowed
to ask it for tokens.

## How it works

A [list of clients](/auth/client-lists) is a stored configuration holding the applications
registered with their identifier and secret. The auth gateway reads every list chosen here and
gathers their clients. It reads them again on its own, so a client added, changed or removed in a
list is taken into account within a couple of minutes, with no restart.

:::warning[No list, no token]
Until a list holding at least one client is chosen, the auth gateway issues no token, whatever
the request.
:::

## Prerequisites

- An [auth gateway](/auth/auth-gateway), created in the environment.
- A list of clients, or the right to create one from this setting.

## Procedure

{/* screenshot: auth-gateway-settings-clients */}

1. Open **API Manager**, go to **Auth Gateways** and open the auth gateway.
2. In its **Overview**, open the **Clients** tab.
3. Choose one or several lists. **New list of clients** creates an empty one and selects it.
4. Choose **Save changes**, then apply the auth gateway when **Apply** opens.

## Parameters

| Field | What it is | Default |
|---|---|---|
| **Chosen lists** | The lists the auth gateway reads. Their clients are gathered. | None |

## Behavior and limits

- A client may be in **one list only**.
- A list that is not yet available in the environment is offered apart, with the action that makes
  it available. It is read once it has been made available there.
- If a change makes a list unreadable, the auth gateway keeps the lists it was using.
- Tokens already issued stay valid until they expire, even once their client is removed.

## See also

- [Register a client](/auth/client-lists#register-a-client)
- [Ask for a token](/auth/client-lists#token-request-client-credentials-grant)
