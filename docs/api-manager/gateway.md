---
title: API Gateway Reference
sidebar_position: 2
---

A **Gateway** is the entry point of traffic for one [environment](/infra/environments). It has a
load balancer of its own, and one or several **access points** through which
[API Instances](/api-manager/api-instances) and [Auth Gateways](/auth/auth-gateway) are reached.

![Gateway Routing](/img/api-manager/gateway.drawio.png)

Rationale: [What a gateway is for](/api-manager/getting-start#what-a-gateway-is-for).

## Create a gateway

Open **API Manager**, go to **Gateways**. The page shows the gateways of the environment as
cards, each with its state. A card opens the page of its gateway, where the **API Instances** menu
lists what is published on it.

Create a gateway from the last card. Its name is generated and cannot be changed; the alias is
the name you give it. Two more things are asked for.

### Exposure mode

The exposure mode decides from where the gateway can be reached. It determines the kind of load balancer the gateway gets, and cannot be worked around with a policy. A gateway that is not exposed to the internet is unreachable from it, whatever its routes.

| Mode | Who can reach the gateway |
|---|---|
| **Public** | Anyone on the internet. This is the default. |
| **Internal** | Only what runs inside the platform. |

### Cloud provider

A public gateway also asks for the cloud provider of the clusters of the environment:
DigitalOcean (the default), Microsoft Azure (AKS), Amazon Web Services (EKS), Google Cloud (GKE)
or Oracle Cloud (OKE). Each provider builds the load balancer from its own settings.

| Provider | Load balancer | Health check of the proxies |
|---|---|---|
| DigitalOcean | regional network load balancer | HTTP on 8080, `/ping` |
| Azure (AKS) | the provider's default | the provider's default (TCP) |
| AWS (EKS) | `aws-load-balancer-scheme: internet-facing` | HTTP on 8080, `/ping`, the proxies as targets |
| Google Cloud (GKE) | the provider's default | set by GKE, not configurable |
| Oracle Cloud (OKE) | network load balancer | the provider's default |

On AWS, the load balancers come from the AWS Load Balancer Controller, which has to be installed
on the cluster.

A cluster without load balancers, such as k3s, ignores the provider. Traefik, the entry point of
the cluster on ports 80 and 443, publishes a public gateway there, and the proxies of the gateway
open no port of their own:

- an HTTPS or TLS access point with a domain is reached on port 443, by the name the caller asks
  for; Traefik passes the encrypted traffic through, and the gateway ends TLS with its own
  certificate;
- an API on an HTTP access point without domain is reached on port 443 at its path,
  `/<business unit>/<environment>/<name>`; Traefik ends TLS there.

Such a gateway refuses the access points Traefik cannot reach, which are TCP, and TLS without a domain.
[Gateway Exposure on Managed and k3s Clusters](/api-manager/gateway-exposure) explains both
paths, and what to put in front of several servers.

### Access points (listeners)

{/* screenshot: gateway-access-points */}

An access point is a port the gateway listens on, with the kind of traffic it takes. A gateway
starts with one HTTP access point on port 80; add the ones you need.

| Kind | Traffic | Default port | What the gateway does |
|---|---|---|---|
| **HTTP** | Standard web traffic | 80 | Reads the requests, unencrypted |
| **HTTPS** | Encrypted web traffic | 443 | Ends the encryption, with a certificate you choose |
| **TLS** | Encrypted traffic passed through | 8443 | Forwards without decrypting, so the backend holds the certificate |
| **TCP** | Raw TCP connections | 8080 | Forwards the connection as it is |

For each access point:

- **Name**: lowercase letters, digits and hyphens. APIs choose an access point by this name.
- **Domain**: only accept traffic for this domain. Leave it empty to accept every domain. Not
  asked for a TCP access point.
- **Certificate.** Required for HTTPS, as a stored configuration of the kind
  [TLS Certificate](/config-sources/templates#tls-certificate). Choose an existing one or create
  it from the field.
- **Who may publish on it**: by default, only what belongs to the same environment.

:::tip[HTTPS is where encryption ends]
With an HTTPS access point, the gateway holds the certificate and your services receive plain
HTTP. Use TLS instead when the service must hold the certificate itself.
:::

## Listener domains

The domain of an access point is chosen among the [custom domains](/api-manager/domains)
registered on the gateway, in its **Domains** tab (public gateways only). Each is offered as it
was registered, a full name or a wildcard:

| Choice shown | Addresses of the APIs |
|---|---|
| `*.example.com` | One host name per API and environment, such as `orders-dev.example.com` |
| `api.example.com` | One address, one path per API and environment, such as `api.example.com/dev/orders` |

On a shared cluster, a public gateway is also offered the
[domains of the platform](/api-manager/domains#platform-domains-on-a-shared-cluster), marked
**Platform**.

One more choice is always offered, marked **internal**, which is the address of the gateway inside the
platform, `<gateway>.<namespace>`. It is what to choose for an access point reached only from
inside the platform.

An HTTPS access point on a custom domain needs a certificate covering its host names. See
[Domain filters of a gateway access point](/api-manager/domains#domain-filters-of-a-gateway-access-point-listener).

:::warning[TLS passthrough hides the request from the gateway]
On a **TLS** access point the gateway forwards encrypted bytes. It cannot read the path or the
headers, so path routing and HTTP policies (authentication, rate limit, headers) do not apply.
Use **HTTPS** unless the backend must terminate TLS itself.
:::

## Gateway settings

{/* screenshot: gateway-settings */}

Once created, a gateway is tuned through its settings.

| Setting | What it does | Defaults |
|---|---|---|
| **Access points** | Add, change or remove access points. | One HTTP access point, port 80 |
| [**Resources**](/api-manager/gateway-settings/resources) | CPU and memory of each instance. | 100m / 128Mi requested, 500m / 256Mi at most |
| [**Scaling**](/api-manager/gateway-settings/autoscaling) | Number of instances: fixed, or following their load. | 2 instances; once autoscaling is on, 2 to 10 at 80% CPU |
| **Shutdown** | How long an instance waits for the connections in progress before stopping. | — |

## When an environment lacks the capacity for a gateway

A gateway shows **Update waiting for capacity** when its environment has reached its CPU or memory limit and refuses the instances
of the last update. The previous version keeps answering. Undeploy what is no longer used in the environment,
or ask for a higher limit, and the deployment resumes by itself. **Waiting for capacity** means that some instances, or all
of them, could not start for the same reason. **Usage and limits**, on the page of the environment, shows what is
used and the limits.

**Update not finished**, **Not started** and **Instances missing** mean that instances could not start for another
reason. Apply the changes again, then contact support if the state stays.

In the list of gateways, a gateway with no instance at all reads **Unhealthy** or **In progress**. Its overview gives
the cause.

## Routes attached to a gateway

- [API Instances](/api-manager/api-instances): your APIs, each on an access point. The
  **API Instances** menu of a gateway lists the ones published on it, with a search, and creates
  new ones on that gateway.
- [Auth Gateways](/auth/auth-gateway): the identity provider of the environment (OpenID Connect, JWT), on an HTTPS access
  point.

[Policies](/api-manager/policies) can be attached to the whole gateway, in which case they apply
to everything published on it, or to one API only.

Every gateway also produces access logs, traces and metrics, visible in
[RMIA Observe](/monitoring/getting-start).
