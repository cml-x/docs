---
title: AI Gateway Reference
sidebar_position: 6
---

An **AI gateway** is an address of an [environment](/infra/environments) where applications ask for
models and agents reach MCP servers. The console lists the gateways under **Agent Router › AI
Gateways**, as cards. The models of a gateway are in its **Models** tab.

Procedure: [Put a First AI Gateway into Service](/agent-router/create-a-gateway).

{/* screenshot: ai-gateway-overview */}

## Tabs of a gateway

| Tab | What it holds |
|---|---|
| **Overview** | The address, the state, who may call, the listeners, the instances and a request to copy. Its **Access** tab holds the token asked and the [models each scope opens](/agent-router/access), its **Domains** tab, on a public gateway, the domains it answers on, its **Resources** tab sets the CPU, the memory and the number of instances, its **Scaling** tab their lowest and highest number |
| **Dashboard** | Charts of the [requests, the models and the tools](/agent-router/metrics) |
| **Models** | The [models](/agent-router/models) of the gateway |
| **Tools** | Its [tool servers](/agent-router/tool-servers) |
| **Access Points** | The ports, the domains and the certificates the gateway answers on |

## Settings of a gateway

| Field | What it does | Default |
|---|---|---|
| **Exposure Mode** | **Public**, reachable from the internet, or **Internal**, from inside the platform only | Public |
| **Load balancer** | An advanced option of a public gateway: a load balancer of its own at a cloud provider. Without it, the platform publishes the gateway through its own entry point | Off on k3s, on elsewhere |
| **Cloud Provider** | The provider of that load balancer, asked only when it is on | DigitalOcean |
| **Authentication** | None, a client application or an identity provider. See [Tokens and Rights](/agent-router/access) | None, a choice is required |

The exposure works as on an [API gateway](/api-manager/gateway#exposure-mode), Traefik in front of
a k3s cluster included.

## Paths served

| Path | What it serves | Format |
|---|---|---|
| `/v1/chat/completions` | Models of every type of provider except Anthropic | OpenAI |
| `/v1/models` | The list of the models of the gateway | OpenAI |
| `/anthropic/v1/messages` | Models of a provider of type Anthropic | Anthropic |
| `/mcp/<tool server>` | The tools of one [tool server](/agent-router/tool-servers) | MCP |

## Access points

A gateway starts with one access point, HTTP on port 80. Others are added in its **Access Points** tab,
such as HTTPS on 443 with a domain and a [certificate](/config-sources/templates#tls-certificate).
The HTTP access point on port 80 can be edited, to give it a domain for example, and must stay the first of the
list: the deployment is refused otherwise.

A domain is first registered in the **Domains** tab of the overview, on a public gateway, and is then offered
to its access points. The tab gives the DNS record to create at the registrar, with the public address
of the gateway. The [rules on domains](/api-manager/domains#limits-and-constraints) are those of an API gateway.

## Instances

| | Default |
|---|---|
| Instances | 2 |
| CPU of each instance | 100m reserved, 500m at most |
| Memory of each instance | 128Mi reserved, 256Mi at most |

Each instance also runs the process that reads the requests and counts the tokens, with the same
reservation and the same limits, which cannot be changed. The CPU and memory are set in the
**Resources** tab of the overview, and the number of instances, fixed or
[following the load](/api-manager/gateway-settings/autoscaling), in its **Scaling** tab.

## Limits

| | |
|---|---|
| Size of a request | 50 MiB, conversation and images included |
| Limit in tokens consumed | None. Tokens are counted, and nothing stops a caller at a given number |
| Destinations | The services of its own environment and public addresses. The private addresses of a network are refused |
| Policies | The gateway takes the [token of its Access tab](/agent-router/access). The security policies of API gateways are not offered on it |

## States

| State | What it means | What to do |
|---|---|---|
| **Healthy** | The gateway takes requests | — |
| **In progress** | A deployment is under way | Wait for it to settle |
| **Unhealthy**, **Failed** | The gateway does not work, for example because an access point is refused | Read the cause, shown when you point at the state, and correct it |
| **Update waiting for capacity** | The environment has reached its CPU or memory limit and refuses the new instances. The previous version keeps answering | Undeploy what is no longer used there, or ask for a higher limit. The deployment then resumes by itself |
| **Waiting for capacity** | Some instances, or all of them, cannot start for the same reason | The same |
| **Update not finished**, **Not started**, **Instances missing** | Instances could not start, for another reason than the limits of the environment | Apply the changes again, then contact support if the state stays |
| **Not deployed** | It exists in the console and not in this environment | Click **Apply changes** |

In the list of gateways, a gateway with no instance at all reads **Unhealthy** or **In progress**. Its overview gives
the cause.

A gateway may be healthy and have no model. It then answers every request with an error.

## Deployment and revisions

The revision shown in the first block of a gateway, a provider, a model or a tool server opens its
deployment page.

| Tab | What it holds |
|---|---|
| **Overview** | The deployment in progress and the revisions, with **Rollback** to return to an earlier one |
| **Components** | What the deployment is made of |
| **Services** | The addresses it opens inside the environment |
| **Instances** | The instances that run |
| **Policies** | The policies attached to it |

A rollback concerns this object only: the other objects of the gateway keep their own revisions.
Deletion stays on the page of the object.

## What restarts a gateway

Changing the CPU or the memory of the gateway, or recycling it, replaces its instances. Models and tool servers
are added, changed and removed without a restart, the first and the last included.

A gateway last applied before December 29, 2026 may still restart when it receives its first model or tool server, or
loses its last one, and the calls in progress are cut. It stops doing so once it is applied again.

## Deletion

**Delete AI gateway**, under **Actions**, is available once the gateway is recycled from every
environment. Models and tool servers name their gateway. The confirmation lists those that depend on the gateway,
and they stop answering once it is deleted. They are not deleted with it.

## See also

- [How an AI Gateway Serves Models and MCP Tools](/agent-router/getting-start)
- [AI Gateway Metrics and Access Log](/agent-router/metrics)
