---
title: Set Camel Runtime Properties
sidebar_position: 6
---

Add properties to the application itself. Its runtime is the one of the environment, set when its Camel Integration Service is activated.

## How it works

Runtime properties are `key=value` pairs given to the Camel runtime at startup. Use them for the settings of the runtime and of components (a thread pool size, a log level) when they need not come from a stored configuration.

:::warning[Not for secrets]
A property typed here is stored with the integration in clear. Put credentials in a Secure Properties configuration.
:::

## Prerequisites

- An [integration](/runtime/integrations), created and bound to an environment.

## Procedure

{/* screenshot: runtime-settings-camel-runtime */}

1. In **Runtime Manager**, go to **Integrations** and open the integration.
2. Choose **Add Capability**, then **Camel Runtime**.
3. In **Runtime Properties**, add one property per line, written `key=value`.
4. Choose **Apply changes**.

## Parameters

| Field | What it is | Default |
|---|---|---|
| **Runtime Properties** | Properties added to the application, written `key=value`. The ones the platform sets cannot be removed. | — |

## Verification

```properties title="Examples of runtime properties"
quarkus.http.limits.max-body-size=20M
camel.main.streamCachingEnabled=true
```

## Behavior and limits

- For your own application settings, prefer a [properties configuration](/runtime/settings/configuration): it is stored once and can differ by environment.
- An integration cannot choose another runtime or another runtime version than the one of its environment. A choice stored before these fields were removed is ignored.

## See also

- [Integrations](/runtime/integrations): every setting at a glance
- [Change how an integration is built](/runtime/settings/build)
