---
title: Configure Health Probes
sidebar_position: 8
---

Adjust the checks that say whether an integration is alive, whether it is ready to receive requests, and whether it has finished starting.

## How it works

Three probes tell the platform about an instance. **Startup**: has it finished starting? **Readiness**: may it receive traffic? **Liveness**: is it stuck and to be restarted? Wrong thresholds cause the two classic failures, which are traffic sent too early and healthy instances restarted in a loop.

:::tip[Slow start: lengthen the startup probe, not liveness]
A generous startup probe gives a slow integration time to start without weakening the detection of a hang later.
:::

The platform sets the probes on every [integration](/runtime/integrations), with the values below. This capability changes a value or turns the probes off. They use port 9876, which is kept apart from the port of the routes and which no gateway publishes.

## What a project needs

The image of a project answers them when its `pom.xml` has this dependency, which the project templates include:

```xml
<dependency>
  <groupId>org.apache.camel.quarkus</groupId>
  <artifactId>camel-quarkus-observability-services</artifactId>
</dependency>
```

For a project whose `pom.xml` is generated, add `camel:observability-services` to the `dependencies` of `.camel.json`, then generate the `pom.xml` again.

:::warning[The deployment fails without the dependency]
An image that does not have it cannot answer: a new deployment never becomes ready and its instance is restarted in a loop. Add the dependency, or turn the probes off with this capability.
:::

## Prerequisites

- An [integration](/runtime/integrations), created and bound to an environment.

## Procedure

{/* screenshot: runtime-settings-health-probes */}

1. In **Runtime Manager**, go to **Integrations** and open the integration.
2. Choose **Add Capability**, then **Health Probes**.
3. Adjust the delays and thresholds of the liveness, readiness and startup checks.
4. Choose **Apply changes**.

## Parameters

| Field | What it is | Default |
|---|---|---|
| **Liveness** | Is the integration still working? If not, it is restarted. | On |
| **Readiness** | May the integration receive requests? If not, none is sent to it. | On |
| **Startup** | Has the integration finished starting? The two others wait for it. | On for a project |

| Check | Path | Period | Timeout | Failures in a row |
|---|---|---|---|---|
| Startup | `/observe/health/live` | 5 s | 5 s | 24, which leaves 120 s to start |
| Readiness | `/observe/health/ready` | 10 s | 5 s | 3 |
| Liveness | `/observe/health/live` | 10 s | 5 s | 6 |

An inline integration has no startup check: its liveness check begins 120 s after the start.

## Behavior and limits

- Applying this setting restarts the integration; it does not rebuild its image.
- An integration that is slow to start and gets restarted before it is ready needs a **startup** check, or a longer initial delay.
- The liveness check asks whether the Camel context is running. It catches a process that no longer answers. Routes that all wait for a slow backend leave it green, so give every outgoing call a timeout.
- A Kafka broker out of reach does not restart the integration: only its readiness check fails, and it receives no request until the broker is back.
- Each of the three checks has its own delays and thresholds.

## See also

- [Integrations](/runtime/integrations): every setting at a glance
- [Size an integration](/runtime/settings/compute)
