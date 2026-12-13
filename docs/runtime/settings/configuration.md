---
title: Load Property Files and Set Runtime Properties
sidebar_position: 1
---

Load stored properties into an integration, so that its routes read their values from outside the code, and add properties to the runtime itself.

## How it works

The setting mounts one or several stored configurations of properties and loads them as Camel properties. Routes read them with `{{key}}` placeholders. The values live in Secret Manager, not in the source, so each environment gets its own.

Runtime properties are `key=value` pairs typed in the setting and given to the Camel runtime at startup. Use them for the settings of the runtime and of components (a thread pool size, a log level) when they need not come from a stored configuration. They are added to the properties the platform sets, which stay in place.

:::info[Read at startup]
A changed property is picked up when the integration restarts, not while it runs.
:::

:::warning[Runtime properties are not for secrets]
A runtime property typed here is stored with the integration in clear. Put credentials in a Secure Properties configuration and load it as a property file.
:::

## Prerequisites

- An [integration](/runtime/integrations), created and bound to an environment.
- For property files, a [Properties](/config-sources/templates#properties-configuration) or [Secure Properties](/config-sources/templates#secure-properties-configuration) configuration, available in the environment. It can be created from the setting.

## Procedure

{/* screenshot: runtime-settings-configuration */}

1. In **Runtime Manager**, go to **Integrations** and open the integration.
2. Choose **Add Capability**, then **Configuration**.
3. In **Property files**, choose the configuration and add it. **New secret** creates one.
4. Turn **Hot Reload** on to reload the integration when the configuration changes.
5. In **Runtime Properties**, add one property per line, written `key=value`.
6. Choose **Apply changes**.

## Parameters

| Field | What it is | Default |
|---|---|---|
| **Property files** | The configurations the integration loads as property files. | — |
| **Hot Reload** | Reload the integration when a mounted configuration changes. | Off |
| **Runtime Properties** | Properties added to the application, written `key=value`. The ones the platform sets cannot be removed. | — |

## Verification

```yaml title="Reading a property in a route"
- setBody:
    simple: "{{orders.greeting}}"
```

```properties title="Examples of runtime properties"
quarkus.http.limits.max-body-size=20M
camel.main.streamCachingEnabled=true
```

## Behavior and limits

- Applying this setting restarts the integration; it does not rebuild its image.
- Several configurations can be added, and their properties are all available.
- A property defined twice takes the value of the configuration loaded last, so give properties distinct names.
- For your own application settings, prefer a property file, which is stored once and can differ by environment.
- The runtime and its version are the ones of the environment. An integration cannot choose others.
- Properties read when the image is built, such as `quarkus.otel.metrics.enabled`, have no effect as runtime properties. Set them in [Build](/runtime/settings/build).

## See also

- [Integrations](/runtime/integrations): every setting at a glance
- [Change how an integration is built](/runtime/settings/build)
- [Tutorial on configuring it](/tutorial/configure)
