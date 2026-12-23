---
title: RMIA Event Streams Reference
sidebar_position: 6
---

**RMIA Event Streams** sets an [environment](/infra/environments) up for Kafka messaging.
It gives the environment an operator of its own, which runs the
[clusters](/messaging/clusters), [users](/messaging/users) and [topics](/messaging/topics) deployed
there.

An environment cannot run a cluster until this service is activated.

## Service Activation

{/* screenshot: env-messaging-activate */}

Open the environment, go to **Event Streams**, then **Activate Event Streams**.

| Field | What it is | Default |
|---|---|---|
| **Version** | The line of versions of the service, written `x.y.*`. One line is offered today, and every environment runs it. | `0.4.*` |

Saving opens **Apply**, as the **Apply** button of the environment does. Choose **All** to apply every service of the environment, or this service alone. The page shows whether the service is healthy.

## Operator Scope

The service installs the Helm chart `oci://ghcr.io/cml-x/charts/cms-operator` in the namespace of
the environment. The operator is started with `--watch-namespace`, so its cache holds that namespace
only, and it has a `Role` there rather than cluster-wide rights.

| | |
|---|---|
| CRDs | `clusters`, `users`, `topics` and `usergroups` of `cms.camelx.io`. They are in the `crds/` folder of the chart. The first environment of a workload cluster creates them, and each upgrade of the service replaces them with those of its version. |
| User roles | The cluster-wide roles of the chart are not installed by an environment. |

## Service Status

| Message | Meaning |
|---|---|
| `Getting the requested CMS version` | The chart is being fetched |
| `The requested CMS version cannot be fetched: …` | The version does not exist, or the registry cannot be reached |
| `Installing the operator` | The release is being installed |
| `The operator is not ready: …` | The release failed, with its reason |
| `Applying your changes to the operator` | A new version is being rolled out |
| `Operator ready` | Clusters can be created in the environment |

## Service Removal

Recycle or remove the service only once the environment holds no cluster, user or topic, because the
operator is what releases them when they are deleted.

## See also

- [Kafka Messaging Model](/messaging/getting-start)
- [RMIA Integration Engine Reference](/infra/integration-engine)
