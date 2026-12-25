---
title: Configure Health Probes
sidebar_position: 8
---

Turn on or off the checks that say whether an integration is alive, whether it is ready to receive requests, and whether it has finished starting.

## How it works

Three probes tell the platform about an instance. **Startup**: has it finished starting? **Readiness**: may it receive traffic? **Liveness**: is it stuck and to be restarted? The readiness and liveness checks wait for the startup check, so a slow start does not count against them.

The platform sets the probes on every [integration](/runtime/integrations), with the values below. This capability only turns them off, or on again. They use port 9876, which is kept apart from the port of the routes and which no gateway publishes.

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
2. In its **Overview**, open the **Health** tab.
3. Turn **Health Checks** on or off.
4. Choose **Save changes**, then apply the integration when **Apply** opens.

## Parameters

| Field | What it is | Default |
|---|---|---|
| **Health Checks** | Check the integration: restart it when it no longer answers, and send it requests only when it is ready. | On |

The values of the checks are those of the platform:

| Check | Path | Period | Timeout | Failures in a row |
|---|---|---|---|---|
| Startup | `/observe/health/live` | 5 s | 5 s | 24, which leaves 120 s to start |
| Readiness | `/observe/health/ready` | 10 s | 5 s | 3 |
| Liveness | `/observe/health/live` | 10 s | 5 s | 6 |

## Behavior and limits

- Applying this setting restarts the integration; it does not rebuild its image.
- An integration has 120 s to start. One that needs longer is restarted before it is ready: turn the checks off for it.
- With the checks off, an instance that hangs is not restarted, and a new deployment receives requests before it is ready.
- The liveness check asks whether the Camel context is running. It catches a process that no longer answers. Routes that all wait for a slow backend leave it green, so give every outgoing call a timeout.
- A Kafka broker out of reach does not restart the integration: only its readiness check fails, and it receives no request until the broker is back.

## See also

- [Integrations](/runtime/integrations): every setting at a glance
- [Size an integration](/runtime/settings/compute)
