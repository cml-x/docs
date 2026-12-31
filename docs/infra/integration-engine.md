---
title: RMIA Integration Engine Reference
sidebar_position: 5
---

**RMIA Integration Engine** sets an [environment](/infra/environments) up for Apache Camel
integrations. It gives the environment an operator of its own, which builds the integrations and
runs them, and tells that operator where images go and how builds run.

An environment cannot run integrations until this service is activated.

Rationale: [Why Camel integration is a service of the environment](/infra/getting-start#why-camel-integration-is-a-service-of-the-environment).

## Service Activation

{/* screenshot: env-camel-activate */}

Open the environment, go to **Integration Engine**, then **Activate Integration Engine**.

| Field | What it is | Default |
|---|---|---|
| **Version** | The line of Camel K versions that builds and runs the integrations of this environment, written `x.y.*`. One line is offered today, and every environment runs it. | `2.11.*` |
| **Runtime** | The runtime integrations are built for, either Quarkus or the legacy Quarkus runtime. | Quarkus |
| **Runtime Version** | Only for the legacy runtime. | — |
| **Base Image** | The image integrations are built on, chosen from the images the platform offers. | OpenJDK 17 (Microsoft, distroless) |

These fields can be changed later from the **Properties** tab of the service.

Saving opens **Apply**, as the **Apply** button of the environment does. Choose **All** to apply every service of the environment, or this service alone. The page shows whether the service is healthy.

## Service Settings

Four settings adjust the service. Each has its own page under **Integration Engine**.

### Registry

{/* screenshot: env-camel-registry */}

The container registry the integrations of this environment are published to.

| Field | What it is | Default |
|---|---|---|
| **Address** | The address of the registry, such as `ghcr.io` or `registry.example.com:5000`. | `ghcr.io` |
| **Organization** | The organization, or the prefix of the repositories, inside the registry. | — |
| **Credentials** | The credentials of the registry, as a configuration of the kind [Image Registry](/config-sources/templates#image-registry). | — |
| **Certificate Authority** | The certificate authority of the registry, when it is a private one. It is a [TLS Certificate](/config-sources/templates#tls-certificate) or a [Secure Resources File](/config-sources/templates#secure-resources-file). | None |
| **Skip Certificate Check** | Allow connections to the registry without verifying its certificate. | Off |

:::warning[A wrong registry setting fails every build]
If the address, the pull secret or the CA of the registry is wrong, **every** integration of the
environment fails at the push step. When all builds fail at once, look here, not at the
integrations.
:::

### Maven

{/* screenshot: env-camel-maven */}

The Maven settings the builds of this environment use.

| Field | What it is |
|---|---|
| **Settings Secret** | A configuration of the kind [Maven Settings](/config-sources/templates#maven-settings). Its `settings.xml` is used for every build. |
| **Settings Security Secret** | A Maven Settings configuration whose `settings-security.xml` is used, when the passwords of the settings are encrypted. Optional. |
| **Maven Options** | Extra options passed to Maven on every build. |

Both fields choose among the same kind of configuration, because one Maven Settings
configuration can hold the two files. Choose the same one in both when it holds both.

:::tip[Mirror Maven Central]
Pointing the Maven settings at an internal mirror makes builds faster and independent of the
internet, and gives you one place to control which artifacts may be used.
:::

### Build

How the integrations of this environment are built. Each build runs in a pod of its own.

| Field | What it is | Default |
|---|---|---|
| **Build Order** | In which order waiting builds run. The choices are one after the other, by dependencies, or first in first out. | By dependencies |
| **CPU Request**, **Memory Request** | What a build asks for. | 200m, 512Mi |
| **CPU Limit**, **Memory Limit** | The most a build may use. | 1000m, 1Gi |
| **Build Timeout** | The longest a build may take, such as `30m`. A build that reaches it is stopped, and tried again. | 15m |

### Operator Resources

The CPU and memory the operator of this environment may use.

| Field | Default |
|---|---|
| **CPU Request** | 100m |
| **Memory Request** | 256Mi |
| **CPU Limit** | 500m |
| **Memory Limit** | 1Gi |

## Apply and recycle

Changing a setting does nothing until it is applied.

- **Apply** deploys the changes of the service that is open.
- **Recycle** removes from the environment what the service deployed.

From the page of the environment itself, both act on every service that is configured.

## Behavior and limits

- Each environment has its **own** operator, so what you set here does not affect another
  environment.
- A change of registry or of base image applies to the integrations built **after** it. Deploy an
  integration again for it to be rebuilt.
