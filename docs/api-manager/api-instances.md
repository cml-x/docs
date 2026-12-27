---
title: API Instance Reference
sidebar_position: 3
---

An **API Instance** exposes one service through a [gateway](/api-manager/gateway). It says on
which access point the API is reached, at which address, and which service answers.

![API Instances](/img/api-manager/api-instance.drawio.png)

Rationale: [What an API instance decides](/api-manager/getting-start#what-an-api-instance-decides).

## Create an API instance

Open **API Manager**, go to **Gateways**, open the gateway the API is published on, then its
**API Instances** menu, and create one. The gateway is already chosen, so only its access point
is asked for. From the **API Instances** page of the menu, the same creation asks for the gateway
too.

An API instance created before the gateways had this menu is still published on its gateway, but
is missing from the list. The gateway says how many are in that case, and **List them here** adds
them.

### Gateway and access point

{/* screenshot: api-instance-gateway-select */}

Choose the gateway, unless the creation was opened from one, then one of its access points. The kind of the access point decides the kind
of route. An HTTP or HTTPS access point gives an HTTP API, a TLS access point a TLS route, a TCP
access point a TCP route.

Nothing else is asked, because the address of the API follows from the domain filter of the access point,
from the name of the API instance and from the environment it is deployed to. For `orders`
deployed to the environment `dev`:

| Domain filter of the access point | Address of the API |
|---|---|
| A wildcard, `*.example.com` | `orders-dev.example.com`, a host name of its own |
| A fixed name, `api.example.com` | `api.example.com/dev/orders` |
| None | `/<business unit>/dev/orders`, on any address that reaches the gateway |

The environment is written in lower case, its spaces turned into hyphens. A host name longer than
63 characters keeps its first 54 and ends with a short hash of the whole name.

With a path, the prefix is removed before the request reaches your service, so `/dev/orders/123`
arrives as `/123`. Your service answers at its root.

Without a domain filter, only an **HTTP** access point is offered, since an HTTPS one needs a domain
for its certificate. The path names the business unit, so two business units never share one.

The address is shown under the access point while you choose it, and in the **Route** block of
the API instance once it is deployed. Promoted to another environment, the API instance takes the
address of that environment.

Two API instances of the same name cannot exist in the same environment. They would share an
address.

### Backend reference

Choose what answers the requests:

- a **service of the platform**: an integration, a messaging cluster or another service of the
  environment, with its port. A messaging cluster offers its brokers. With external brokers, the
  service `<cluster>-external` is the one to publish to clients outside the platform;
- an [upstream](/api-manager/upstreams), a service outside the environment that you declared.

## Audience ID (`aud` claim)

{/* screenshot: api-instance-audience-id */}

Every API instance is given an **audience ID**, shown on its page. It identifies this API in the
tokens that are issued for it:

- a [client](/auth/client-lists) lists the audience IDs of the APIs it calls, and every token it
  obtains names them;
- the [JWT policy](/auth/protect-api-with-jwt) of the API can refuse a token that does not name
  it.

The audience ID is worked out from the API itself, so it does not change when the API is deployed
again, and two different APIs never share one.

:::warning[The audience ID is what ties tokens to this API]
Tokens are issued for audiences. If the JWT rule of this API does not check its audience, a
token obtained for any other API of the same issuer is accepted here.
:::

## API instance page

The page of an API instance shows its address, its backend, its audience ID and whether the
gateway accepted it.

From there you can:

- attach [policies](/api-manager/policies), which decide who may call the API, how fast, what happens when
  the backend is slow;
- rewrite the path or the host name before the request reaches the backend;
- add, replace or remove headers on requests and responses.
