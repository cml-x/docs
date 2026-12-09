---
title: Custom Domain Reference
sidebar_position: 4
---

A **custom domain** is a DNS domain of your own registered on a **public gateway**, so that its
access points and the APIs behind them answer under names such as `orders.example.com`.

The domains belong to the gateway: there is no list of domains apart from it. Each access point
of the gateway chooses its domain filter among them.

```
Register the domains on the gateway ──► Choose one on an access point ──► Publish APIs
   (Domains tab, domains trait)          (gateway listener)              (API instances)
```

## Register the domains of a public gateway

{/* screenshot: domain-add */}

Open **API Manager → API Gateways**, a public gateway, then its **Domains** tab. Add one domain
per line, in one of two forms:

| Form | Example | What it covers |
|---|---|---|
| Full name | `api.example.com` | That name only |
| Wildcard | `*.example.com` | Every name one level under `example.com`: `orders.example.com`, `billing.example.com` |

A domain is written without scheme, path or port, and a wildcard only as its first part
(`*.example.com`, not `api.*.example.com`). Save, then apply the gateway.

The tab is shown on public gateways only. The domains are kept on the Gateway resource in the
annotation `gateways.<gateway>/domains`, joined by commas; the console shows them as a list.

## Domain filters of a gateway access point (listener)

{/* screenshot: domain-access-point */}

A domain is used through the **Domain filter** field of an
[access point](/api-manager/gateway#access-points-listeners). Open the gateway, then **Access
points**, and choose the filter among:

- **No domain filter**: the access point accepts every host name;
- the **internal** host of the gateway, `<gateway>.<namespace>`, offered on every gateway, for an
  access point reached only by workloads of the platform;
- each domain registered on the gateway, as it was registered.

| Filter chosen | Addresses of the APIs |
|---|---|
| `*.example.com` | One host name per API: `orders.example.com` |
| `api.example.com` | One address, one path per API: `api.example.com/orders` |

An access point serves one domain. To serve two domains, add one access point per domain. Apply
the gateway for the change to take effect.

### Bring your own certificate for HTTPS on a custom domain

An **HTTPS** access point ends the encryption with a certificate you provide, stored as a
[TLS Certificate](/config-sources/templates#tls-certificate) configuration and made available
to the environment of the gateway. It must cover the domain of the access point: a wildcard
certificate for `*.example.com`, a certificate for the name itself for `api.example.com`.

No certificate is issued for a custom domain on your behalf. On a **TLS** access point the
gateway forwards the encrypted traffic and the backend holds the certificate.

## Publish an API under the domain

When you create an [API instance](/api-manager/api-instances), choose the gateway and the
access point that carries the domain. The access point decides how the API is addressed:

| Access point domain | Address of the API | What you enter |
|---|---|---|
| `*.example.com` | `orders.example.com` | The host name of the API, under the domain |
| `api.example.com` | `api.example.com/orders` | The base path of the API |

A route is accepted by the gateway only if its host name matches the domain of the access
point: `orders.example.org` is refused on an access point for `*.example.com`.

## Limits and Constraints

- Domains are registered on public gateways. A private or internal gateway offers no domain but
  its internal host.
- A domain is offered only to the access points of the gateway it is registered on. To serve the
  same domain on two gateways, register it on both.
- Removing a domain from the gateway does not change the access points that use it: change them
  before applying.
- Certificates of custom domains are not issued by the platform.
