---
title: Custom Domain Reference
sidebar_position: 4
---

A **custom domain** is a DNS domain of your own registered on a **public gateway**, so that its
access points and the APIs behind them answer under names such as `orders.example.com`.

The domains belong to the gateway, and there is no list of domains apart from it. Each access point
of the gateway chooses its domain filter among them.

```
Register the domains on the gateway ──► Choose one on an access point ──► Publish APIs
   (Domains tab, domains trait)          (gateway listener)              (API instances)
```

## Register the domains of a public gateway

{/* screenshot: domain-add */}

Open **API Manager → API Gateways**, a public gateway, then the **Domains** tab of its
overview. Add one domain per line, in one of two forms:

| Form | Example | What it covers |
|---|---|---|
| Full name | `api.example.com` | That name only |
| Wildcard | `*.example.com` | Every name one level under `example.com`, such as `orders.example.com`, `billing.example.com` |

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
- each domain registered on the gateway, as it was registered;
- the **Platform** domains of a public gateway that runs on a shared cluster.

| Filter chosen | Addresses of the APIs |
|---|---|
| `*.example.com` | One host name per API and environment, such as `orders-dev.example.com` |
| `api.example.com` | One address, one path per API and environment, such as `api.example.com/dev/orders` |

An access point serves one domain. To serve two domains, add one access point per domain. Apply
the gateway for the change to take effect.

### Platform domains on a shared cluster

A shared cluster is open to every organization, and the platform has a domain for it. A public
gateway of that cluster can use two names without registering any or touching a DNS:

| Domain | Addresses of the APIs |
|---|---|
| `<gateway>.<cluster>.rmia.app` | One address, one path per API and environment |
| `*.<cluster>.rmia.app` | One host name per API and environment |

Prefer the first. The wildcard is common to every gateway of the cluster, and only one of them can
answer for it.

The certificate of the platform covers both. It is offered beside those of the business unit, with
the mark **Platform**; choose **Make available** the first time it is used in an environment. Its
content is not shown, and it cannot be changed from a business unit.

A cluster of your own has no platform domain. Register yours on the gateway instead.

### Bring your own certificate for HTTPS on a custom domain

An **HTTPS** access point ends the encryption with a certificate you provide, stored as a
[TLS Certificate](/config-sources/templates#tls-certificate) configuration and made available
to the environment of the gateway. It must cover the domain of the access point. That means a wildcard
certificate for `*.example.com`, a certificate for the name itself for `api.example.com`.

No certificate is issued for a custom domain on your behalf. On a **TLS** access point the
gateway forwards the encrypted traffic and the backend holds the certificate.

## Publish an API under the domain

When you create an [API instance](/api-manager/api-instances), choose the gateway and the
access point that carries the domain. The access point decides how the API is addressed, from the
name of the API instance and its environment; nothing is typed:

| Access point domain | Address of `orders` in `dev` |
|---|---|
| `*.example.com` | `orders-dev.example.com` |
| `api.example.com` | `api.example.com/dev/orders` |

## Limits and Constraints

- Domains are registered on public gateways. An internal gateway offers no domain but
  its internal host.
- A domain is offered only to the access points of the gateway it is registered on. To serve the
  same domain on two gateways, register it on both.
- Removing a domain from the gateway does not change the access points that use it. Change them
  before applying.
- Certificates of custom domains are not issued by the platform.
