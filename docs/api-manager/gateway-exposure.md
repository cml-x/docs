---
title: Gateway Exposure on Managed and k3s Clusters
sidebar_position: 0.7
---

A public gateway reaches the internet by one of two paths, and the platform picks it from the
cluster of the environment. On a managed Kubernetes service (DigitalOcean, AKS, EKS, GKE, OKE),
the provider gives each gateway a load balancer of its own. On a cluster without load balancers,
such as k3s on your own servers, Traefik already holds ports 80 and 443 and becomes the only way
in. Nothing changes in the API instances or their policies, but the address to declare in DNS,
the place where TLS ends, the address the gateway sees for a caller and the cost all differ.

This page explains both paths, then what changes when a k3s cluster has several servers and
something has to sit in front of them.

## Comparison of the two exposure paths

The cluster decides. A k3s cluster is detected from its version, and the `loadBalancer` setting
of the gateway can force either path. An internal gateway takes neither and stays reachable from
inside the platform only.

| | Managed cluster | k3s cluster |
|---|---|---|
| Entry | One provider load balancer per public gateway | Traefik, shared by every gateway |
| Service of the proxies | `LoadBalancer` | `ClusterIP`, no port opened on the servers |
| Address in DNS | The address of the load balancer, one per gateway | The address of the platform, the same for every gateway |
| Where TLS ends | At the gateway | At the gateway for an access point with a domain, at Traefik for an API reached by path |
| Access points accepted | HTTP, HTTPS, TLS, TCP | HTTP, HTTPS, and TLS with a domain |
| Cost | One billed load balancer per gateway | Nothing per gateway |

## One load balancer per gateway on a managed cluster

![Two public gateways on a managed cluster, each with its own provider load balancer, which sends TCP 443 to the Envoy proxies of the gateway, then on to an integration or an upstream](/img/api-manager/exposure-cloud.drawio.png)

The Service of the proxies is of type `LoadBalancer`, with the annotations of the
[provider you chose](/api-manager/gateway#cloud-provider). The provider builds a network load
balancer that forwards TCP as it is, so TLS still ends at the gateway, with the certificate of the
access point. Where the provider allows it, the load balancer checks the proxies over HTTP on
port 8080 at `/ping`, and stops sending calls to one that does not answer.

Points to know:

- **Each public gateway is a load balancer on the bill.** Group the APIs of one audience on one
  gateway, and keep separate gateways for audiences that must stay apart (partners, public,
  back office).
- **The address appears once the provider has built the load balancer.** The gateway page then
  shows it, with the record to create, which is an `A` record for an address and a `CNAME` for a host name.
  A wildcard record (`*.example.com`) serves every API under a wildcard access point.
- **The address the gateway sees for a caller depends on the provider.** The traffic policy of
  the Service is `Cluster`, which means a server that receives a call for a proxy running elsewhere forwards
  it, and the caller's address can be replaced on the way. Check the address the gateway logs
  before writing [IP rules](/api-manager/policy-tasks/ip-rules).
- **On AWS, the AWS Load Balancer Controller must be installed** on the cluster. Without it, the
  Service waits for an address that never comes.
- **The exposure cannot be changed on an existing gateway.** Moving from public to internal means
  a new gateway, then moving the API instances to it.

## Traefik as the only entry on k3s

![On k3s, calls reach Traefik on port 443. Traefik sends a call for api.example.com to the HTTPS access point of the gateway with its TLS untouched, and a call for a path to the HTTP access point after ending TLS itself. No port of the gateway is open on the servers.](/img/api-manager/exposure-k3s.drawio.png)

k3s installs Traefik and gives it ports 80 and 443 on every server. A gateway cannot take them,
so the platform publishes each public gateway through Traefik, and the proxies of the gateway
keep an address inside the cluster (`ClusterIP`). The gateway is marked
`gateways.<name>/published-by: traefik`, and each access point gets a Traefik route of its own:

| Access point | Traefik route | Where TLS ends | Address of an API |
|---|---|---|---|
| HTTPS or TLS with a fixed domain | `IngressRouteTCP` on `HostSNI`, TLS passed through | At the gateway | `https://api.example.com/<environment>/<name>` |
| HTTPS or TLS with a wildcard domain | `IngressRouteTCP` on `HostSNIRegexp` for the access point, and one on `HostSNI` for the name of each API, TLS passed through | At the gateway | `https://<name>-<environment>.example.com` |
| HTTP without domain | `IngressRoute` on the path of each API | At Traefik | `https://<platform>/<business unit>/<environment>/<name>` |

Callers always use port 443, whatever the port of the access point, because Traefik forwards to that
port inside the cluster. Port 80 answers with a redirection to 443, set on Traefik for the whole
platform.

Points to know:

- **TCP access points, and TLS ones without a domain, are refused.** Traefik reads the name the
  caller asks for (SNI) to choose a gateway; without a name, an access point would take all of
  port 443. Keep raw TCP for a gateway on a managed cluster, or an internal gateway.
- **An API reached by path uses Traefik's certificate.** Traefik ends TLS there, and on a fresh
  k3s its default certificate is self-signed. Give Traefik a default certificate for the host
  name of the platform (a `TLSStore` named `default`), and tell callers to use that name. For
  APIs open to partners, prefer an HTTPS access point with a domain. The certificate is then the
  one you chose for the gateway.
- **A fixed domain belongs to one gateway.** Two gateways that publish the same name on Traefik
  compete for it. Register each fixed domain on a single gateway.
- **Gateways can share a wildcard domain.** Each API published under it has a Traefik route on
  its own name, which leads to its gateway and is read before any wildcard. A name under the
  wildcard that no API holds reaches one of the gateways, and gets a 404 from it.
- **A domain served by a gateway stays out of any CDN proxy.** A CDN that ends TLS (Cloudflare in
  proxied mode, for example) hides the name from Traefik and takes TLS away from the gateway.
  Create its record in DNS-only mode.
- **The gateway sees Traefik as the caller.** Traefik opens a new connection to the proxies, and
  no PROXY protocol header carries the caller's address between them. IP rules on such a gateway
  therefore match the address of Traefik inside the cluster. Filter callers in front of Traefik,
  or on a gateway of a managed cluster, until the address is carried through.

## ServiceLB on several k3s servers

![Three k3s servers each answer on port 443 through ServiceLB; Traefik runs on server 2 only, so calls received by servers 1 and 3 take an extra hop to it before reaching the Envoy proxies of the gateway](/img/api-manager/exposure-k3s-servicelb.drawio.png)

ServiceLB, the load balancer built into k3s, runs a small `svclb` pod on every server. Each one
listens on ports 80 and 443 of its server and forwards to Traefik, wherever Traefik runs. The
Service of Traefik then lists every server address, and any server can be given to callers.

What follows from it:

- Traefik is a single point while it has one replica. If its server stops, every server
  still accepts connections and none can answer. Run as many replicas as servers, spread one
  per server.
- A call can cross two servers. With the default traffic policy (`Cluster`), a server that
  does not run Traefik forwards the call to one that does, and the caller's address becomes that
  of the server. With `Local`, a server only hands calls to a Traefik running on it, so the address
  is kept, and a server without Traefik refuses the call, which makes one Traefik per server
  necessary.
- Callers still need one address. The servers' addresses can change and a server can stop.
  The next section compares what can sit in front of them.

## One address in front of several k3s servers

![Three ways to give callers one address for three k3s servers. One DNS record per server without health check, a virtual IP held by one server and moved to another when it stops, or a TCP load balancer that spreads the calls and drops a server that fails its check](/img/api-manager/exposure-k3s-front.drawio.png)

Whatever sits in front, the gateways do not change. They stay `ClusterIP` behind Traefik. Only
the DNS records move, from the servers to the front address, and that address is the one the
console calls "the address of the platform".

| | DNS round robin | Virtual IP | TCP load balancer |
|---|---|---|---|
| What callers resolve | One record per server | One address held by one server at a time | The address of the load balancer |
| When a server stops | Callers keep reaching it until its record is removed and caches expire | The address moves to another server in a few seconds | The server fails its check and leaves the pool |
| Spreading of calls | Left to the callers' resolvers | None, as one server takes all the calls at a time | By the load balancer |
| Caller's address at Traefik | Kept with `Local`, lost with `Cluster` | Same as round robin | Lost, unless the load balancer sends PROXY protocol |
| Needs | A low TTL on the records | Servers on one layer 2 network, or a floating IP from the provider | A load balancer that forwards TCP (HAProxy, a hardware appliance, a provider's network load balancer) |

### DNS round robin

The simplest is one `A` record per server under the same name, and a wildcard record for wildcard
access points. Nothing checks the servers, so a stopped server keeps receiving the share of
callers that resolved it. Keep the TTL low (60 seconds) and remove the record of a server before
stopping it. Use it for a test platform, or alongside one of the two others.

### Virtual IP

One address, held by one server, moves to another when that server stops. To do so, kube-vip or
keepalived announce it on the network, or MetalLB in layer 2 mode hands it to the Service of
Traefik. All calls go through the server that holds it, so the virtual IP brings failover and no
spreading.

- With MetalLB, start k3s with `--disable=servicelb`, because two load balancer implementations on the
  same Service fight over it.
- Most cloud networks drop the announcements a virtual IP relies on. On rented servers, use the
  provider's floating IP, moved by its API, or its load balancer.

### TCP load balancer

A load balancer in front of the servers spreads the calls, checks each server and drops the ones
that fail. It must forward TCP on 443 as it is. A load balancer that ends TLS hides the name
Traefik routes on, and takes TLS away from the gateways, whose certificates are never presented.

To keep the caller's address, let the load balancer send the PROXY protocol (version 2) and tell
Traefik to trust it, in the k3s configuration of the Traefik chart:

```yaml title="/var/lib/rancher/k3s/server/manifests/traefik-config.yaml"
apiVersion: helm.cattle.io/v1
kind: HelmChartConfig
metadata:
  name: traefik
  namespace: kube-system
spec:
  valuesContent: |-
    deployment:
      replicas: 3
    ports:
      websecure:
        proxyProtocol:
          trustedIPs:
            - 192.0.2.10/32   # the address the load balancer connects from
```

Traefik then knows the caller. The gateway behind it still sees Traefik, as explained above.

## Recommended setup for each case

- On a test or demonstration platform on one k3s server, put DNS records on the server and publish APIs by
  path or under a wildcard access point. Accept Traefik's certificate on path-based APIs, or give
  Traefik one.
- A k3s platform in production needs at least three servers, one Traefik per server, a virtual IP
  or a TCP load balancer in front, and DNS records on that front address only. Publish APIs under
  HTTPS access points with a domain, ideally a wildcard, so that callers get the gateway's
  certificate.
- For IP filtering or raw TCP, use a gateway on a managed cluster, where the provider's load
  balancer reaches the proxies directly, or filter in front of Traefik.
- On a managed cluster, use one gateway per audience, since each one is a load balancer, and an internal
  gateway for what only the platform calls.

## See also

- [API Gateway Reference](/api-manager/gateway): exposure modes, providers and access points
- [Custom Domain Reference](/api-manager/domains): domains, filters and certificates
- [Request Routing](/api-manager/how-requests-are-routed): how an address leads to an API instance
- [Allow or Deny Client IP Ranges](/api-manager/policy-tasks/ip-rules): which address the rules see
