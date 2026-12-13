---
title: 2. Deploy the Integration
sidebar_position: 3
---

An integration runs in an [environment](/infra/environments). Deploying means building an image
from your route, then starting it there.

## Environment binding

{/* screenshot: tutorial-bind-environment */}

Open `orders-api`. Choose **Bind to environment** and pick the environment, `dev` for example.

An integration can be bound to several environments. Each one is deployed separately, which is how
the same integration goes from development to production.

## Build and rollout

{/* screenshot: tutorial-build-progress */}

With the environment selected, choose **Apply changes**.

Two things then happen, the first time:

1. **Build**: the platform turns your route into a container image. It resolves the
   dependencies with Maven, compiles, and publishes the image to the registry of the environment.
   This takes a few minutes the first time.
2. **Run**: the image is started. The integration is ready when its route has started.

The overview of the integration follows both. The build has a log of its own. When a build fails,
that is where the reason is, most often a dependency that cannot be found, or a route that does
not parse.

:::tip[Later deployments are faster]
A change that does not touch the route or its dependencies (a property, a variable, more memory)
does not rebuild the image. The integration only restarts.
:::

## Integration phases and readiness

{/* screenshot: tutorial-integration-running */}

The page of the integration shows where the deployment stands. "Running" and "ready" are two different things, because the process can be up while its routes have not started.

| What you see | What it means |
|---|---|
| Build in progress | The image is being made |
| Running, ready | The route started and answers |
| Running, not ready | The process started but the route did not, so read the logs |
| Error | The build failed, or the integration stops as soon as it starts |

:::info[Why "ready" matters]
The gateway and other workloads only send traffic to instances that are ready. An integration
that is running but not ready receives nothing, which looks like an outage from outside.
:::

## Call the in-cluster service

The integration has no public address yet. To check it from inside the environment, call its
service by name, which is the name of the integration:

```bash title="From inside the environment"
curl http://orders-api/orders
```

```json title="Answer"
{"service":"orders","status":"ok"}
```

## Logs and instance state

The page of the integration gives its instances and their state. For the rest, open
**Monitoring**:

| You want | Look at |
|---|---|
| What the route logged | **Logs Insight** |
| How many requests, how fast, how many failed | **Metrics** |
| Where the time of one request went | **Distributed Traces** |

Nothing has to be added to the route for this. It comes from the monitoring dependencies that
every integration carries.

## Redeploy after a source change

Edit the source of the integration, then **Apply changes** again. Each deployment is kept as a
**revision**, so you can see what was deployed and when, and go back to an earlier one.

:::warning[A rollback restores source and settings together]
A revision records the whole integration. Rolling back also returns the settings to what they
were, including a property you had corrected since.
:::

## Undeploy the Integration

**Undeploy** removes the integration from the selected environment and keeps its definition.
**Delete** removes the integration itself.

Next, [externalize the configuration](/tutorial/configure).
