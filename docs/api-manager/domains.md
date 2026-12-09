---
title: Custom Domain Reference
sidebar_position: 4
---

A **custom domain** is a DNS domain of your own (`example.com`) registered for a business unit,
so that gateways and APIs are published under names such as `orders.example.com`.

A domain is a record of the business unit: its name, an optional alias and its date of creation.
The platform creates no DNS zone for it; the names you publish are declared in the DNS where the
domain is hosted today.

```
Add the domain ──► Choose it on an access point ──► Publish APIs ──► Declare the names in your DNS
  (registered)       (gateway listener)              (API instances)    (records to the gateway)
```

## A domain belongs to the business unit, and its name is fixed

- A domain belongs to the **business unit as a whole**, not to one of its deployment
  environments. It is offered to the gateways of every environment of the business unit.
- Its **name** cannot be changed once added. The identifier of the domain is drawn from the
  business unit and the name, so the same name is registered once per business unit. Another
  business unit can register the same name.
- Its **alias** is the label shown next to it in the console.

## Add a domain

{/* screenshot: domain-add */}

Open **API Manager → Custom Domains**, then **Add Domain**.

1. **Domain name.** A full domain name (`example.com`, `api.example.com`) without scheme, path,
   port or wildcard. A domain the business unit already has is refused.
2. **Alias**, optional.
3. **Add domain** registers it. The domain is listed at once and offered on the access points
   of your gateways.

In the list, open a domain to see the filters it offers to access points.

:::tip[Dedicate a subdomain]
Registering `api.example.com` rather than `example.com` keeps the names of your APIs apart from
the rest of your DNS.
:::

## Domain filters of a gateway access point (listener)

{/* screenshot: domain-access-point */}

A domain is used through the **Domain filter** field of an
[access point](/api-manager/gateway#access-points-listeners) of a gateway. Open the gateway,
then **Access points**, and choose the filter. Each custom domain offers three:

| Choice shown | Host name set on the listener | Use it when |
|---|---|---|
| `{api-name}.example.com` | `*.example.com` | Each API has a host name of its own under the domain: `orders.example.com`, `billing.example.com`. |
| `example.com` | `example.com` | The access point serves the domain itself. |
| `example.com/{path}` | `example.com` | The domain is one address and APIs are told apart by their path: `example.com/orders`. |

The last two set the same host name on the listener: the path is matched by the routes of the
APIs, not by the access point.

The same field also offers, whatever your domains:

- **No domain filter**: the access point accepts every host name;
- the **platform domain** of the cluster, which needs no domain of yours;
- the **internal** address of the gateway, `<gateway>.<namespace>`, for an access point reached
  only by workloads of the platform.

An access point serves one host name. To serve two domains, or a domain both by host name and by
path, add one access point per choice. Apply the gateway for the change to take effect.

### Bring your own certificate for HTTPS on a custom domain

An **HTTPS** access point ends the encryption with a certificate you provide, stored as a
[TLS Certificate](/config-sources/templates#tls-certificate) configuration and made available
to the environment of the gateway. It must cover the host names the access point serves:

- `*.example.com` for the `{api-name}.example.com` choice, a wildcard certificate;
- `example.com` for the two other choices.

No certificate is issued for a custom domain on your behalf. On a **TLS** access point the
gateway forwards the encrypted traffic and the backend holds the certificate.

## Publish an API under the domain

When you create an [API instance](/api-manager/api-instances), choose the gateway and the
access point that carries the domain. The access point decides how the API is addressed:

| Access point domain | Address of the API | What you enter |
|---|---|---|
| `*.example.com` | `orders.example.com` | The host name of the API, under the domain |
| `example.com` | `example.com/orders` | The base path of the API |

A route is accepted by the gateway only if its host name matches the domain of the access
point: `orders.example.org` is refused on an access point for `*.example.com`.

## DNS records to declare for the domain

The platform writes no record for a custom domain. In the DNS that hosts the domain, point each
name you publish at the load balancer of the gateway, as an `A` or a `CNAME` record:

| What you configure | Record to declare |
|---|---|
| An access point with the domain `example.com` | `example.com` |
| An API instance with its own host name `orders.example.com` | `orders.example.com`, or a wildcard `*.example.com` that covers every API |

A new record takes the usual DNS propagation time to be visible everywhere.

## Limits and Constraints

- A domain is registered once per business unit, and its name cannot be changed: add the new
  domain, move the access points to it.
- A wildcard cannot be registered; wildcards are host names of access points.
- A domain cannot be removed from the console.
- Certificates of custom domains are not issued by the platform.
