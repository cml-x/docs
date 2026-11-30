---
title: CMS Topic Reference
sidebar_position: 5
---

A **topic** is a topic of a [cluster](/messaging/clusters), declared rather than created by a
client. It is deployed as a `Topic` resource of `cms.camelx.io/v1alpha1`, and listed on the
**Topics** tab of its cluster.

{/* screenshot: cms-cluster-topics */}

## Topic Settings

| Field | What it is | Default |
|---|---|---|
| **Name** | The name of the `Topic` resource | — |
| **Topic name** | The name of the topic in the cluster. Immutable. | The name of the resource |
| **Partitions** | The number of partitions. Immutable: the broker cannot add partitions to a topic. | `1` |
| **Settings** | Topic configs, as `key = value` | None |
| **On deletion** | `Retain` keeps the topic and its messages in the cluster; `Delete` removes them | `Retain` |

The cluster is not a field: a topic is created from the page of its cluster, and carries its name in
the label `cms.camelx.io/cluster`.

## Supported Configs

| Config | What it sets |
|---|---|
| `cleanup.policy` | `delete` or `compact` |
| `retention.ms` | How long messages are kept |
| `retention.bytes` | How much of a partition is kept |
| `max.message.bytes` | The largest message accepted |
| `message.timestamp.type` | `CreateTime` or `LogAppendTime` |

## Declared and Unmanaged Topics

A cluster with **Clients create topics** on also holds topics that no `Topic` resource declares. The
status of the cluster counts them as unmanaged; they are not listed in the console.

## Status

The status reports the topic name, its partitions and the configs the broker applied, and
conditions that say whether the topic exists in the cluster.

## See also

- [CMS Cluster Reference](/messaging/clusters)
- [Kafka Messaging Model](/messaging/getting-start)
