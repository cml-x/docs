---
title: Make a Project Answer the Health Probes
sidebar_position: 8
---

Give the image of a project what it needs to answer the checks of the platform. An integration whose routes are written in the console answers them without any change.

## How it works

Three probes tell the platform about an instance. **Startup**: has it finished starting? **Readiness**: may it receive traffic? **Liveness**: is it stuck and to be restarted? The readiness and liveness checks wait for the startup check, so a slow start does not count against them.

The platform sets the probes on every [integration](/runtime/integrations), with the same values for all: there is nothing to set. They use port 9876, which is kept apart from the port of the routes and which no gateway publishes.

## Add the dependency

The image of a project answers the probes when its `pom.xml` has this dependency, which the project templates include:

```xml
<dependency>
  <groupId>org.apache.camel.quarkus</groupId>
  <artifactId>camel-quarkus-observability-services</artifactId>
</dependency>
```

For a project whose `pom.xml` is generated, add `camel:observability-services` to the `dependencies` of `.camel.json`, then generate the `pom.xml` again.

:::warning[The deployment fails without the dependency]
An image that does not have it cannot answer: a new deployment never becomes ready and its instance is restarted in a loop. Add the dependency, then deploy again.
:::

## Values of the probes

| Check | Path | Period | Timeout | Failures in a row |
|---|---|---|---|---|
| Startup | `/observe/health/live` | 5 s | 5 s | 24, which leaves 120 s to start |
| Readiness | `/observe/health/ready` | 10 s | 5 s | 3 |
| Liveness | `/observe/health/live` | 10 s | 5 s | 6 |

## Behavior and limits

- An integration has 120 s to start. One that needs longer is restarted before it is ready. Raise its [CPU limit](/runtime/settings/compute), or move the long work out of the start.
- An integration deployed before the platform set the probes has none until it is applied again.
- The liveness check asks whether the Camel context is running. It catches a process that no longer answers. Routes that all wait for a slow backend leave it green, so give every outgoing call a timeout.
- A Kafka broker out of reach does not restart the integration: only its readiness check fails, and it receives no request until the broker is back.

## See also

- [Integrations](/runtime/integrations): every setting at a glance
- [Size an integration](/runtime/settings/compute)
