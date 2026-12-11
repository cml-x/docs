---
title: Kafka Log Destination Reference
sidebar_position: 2
---

A **Kafka** destination publishes the logs of the environment to a topic, one message per log entry.
Any Kafka cluster that the environment reaches can receive them; this page also gives the settings of
a [CMS cluster](/messaging/clusters) and of its receiving topic. The options it shares with other
destinations are in [Options Shared by Log Destinations](/infra/log-destinations/options).

## Destination Fields

| Field | What it is | Default |
|---|---|---|
| **Brokers** | The bootstrap addresses of the cluster, separated by commas, such as `kafka-1:9092,kafka-2:9092` | — |
| **Topic** | The topic the logs are published to | — |
| **Message Format** | How a log entry is written in a message: JSON, Plain text, LTSV, CSV, MessagePack, Hash or Single value | JSON |
| **Flush Interval** | How often waiting logs are sent ([How Logs Are Sent](/infra/log-destinations/options#how-logs-are-sent)) | 2 minutes in the form |

Messages carry no key: the client spreads them over the partitions of the topic.

## Options

| Option | Fields | See |
|---|---|---|
| **TLS** | **Certificate authority**, **CA Key**, **Client certificate**, **Use System CAs** | [TLS](/infra/log-destinations/options#tls) |
| **Authentication** | **Credentials Secret**, **Username Key**, **Password Key**, **SASL over TLS**, **SCRAM Mechanism** | Below |
| **Buffer** | **Flush Every**, **Batch Size** | [How Logs Are Sent](/infra/log-destinations/options#how-logs-are-sent) |
| **Settings** | **Compression**, **Required Acknowledgements** | Below |

| Field | What it is | Default |
|---|---|---|
| **SASL over TLS** | Sign in over the TLS connection | On |
| **SCRAM Mechanism** | `SCRAM-SHA-256` or `SCRAM-SHA-512`; without it, the user name and password are sent as PLAIN | PLAIN |
| **Compression** | gzip, snappy, lz4 or zstd for the messages; without it, none | None |
| **Required Acknowledgements** | How many replicas confirm a message before it counts as sent: `-1` for all, `1` for the leader, `0` for none | `-1` |

Keep **Required Acknowledgements** at `-1`: with `0`, a message the cluster refuses is lost without a
retry.

## Send Logs to a CMS Cluster

A CMS cluster accepts TLS only, at the address of its [access](/messaging/clusters#access).

| Destination setting | Value |
|---|---|
| **Brokers** | The address the status of the cluster gives in `bootstrapServers`, `<cluster>-<environment>.<domain>:443` |
| **Topic** | The name of the receiving topic, created beforehand |
| **TLS**, **Certificate authority** | The configuration of the certificate the cluster presents, its **Certificate** field, made available to the environment of the exporter |
| **Authentication**, **Credentials Secret** | When the cluster has **Clients sign in** on: the **Password configuration** of a [user](/messaging/users) of the cluster |
| **Authentication**, **SCRAM Mechanism** | The **Sign-in method** of that user, `SCRAM-SHA-512` by default |
| **Buffer**, **Batch Size** | At most the **Largest batch of messages** of the topic |

Without the **TLS** option, the exporter speaks plain Kafka to a port that waits for TLS: every batch
fails with `Could not connect to any of the seed brokers ... ETIMEDOUT`, and no log reaches the topic.

## The Receiving Topic

| Topic setting | Recommendation |
|---|---|
| **Partitions** | Several, as many as the consumers that read the logs in parallel. Logs without a key fill all of them. |
| **Keep messages for** | The time the consumers of the logs may fall behind, such as 3 days |
| **Keep at most** | A bound on the space the logs take, per partition |
| **Largest batch of messages** | At least the **Batch Size** of the destination: 8 MB for the default batch |

A batch larger than **Largest batch of messages** is refused with `MessageSizeTooLarge`, sent again
and refused again: the logs behind it wait until the topic accepts it. Raising the topic's size, or
lowering **Batch Size**, lets them through; the logs held meanwhile are sent then.

## Recommended Settings by Goal

| Goal | Flush Interval and Flush Every | Batch Size | Largest batch of messages of the topic |
|---|---|---|---|
| Logs readable within seconds | `10s` | 1 MB | Default, 1 MB |
| An environment that writes many logs | `30s` to `1m` | 8 MB | 8 MB |
| Logs consumed by several readers at once | As above | As above | As above, with one partition per reader |

On a CMS cluster, every batch costs about a quarter of a second, whatever its size: fewer, larger
batches carry more logs per second. The measurements are in
[Throughput, Partitions and Brokers](/messaging/throughput).

## Troubleshooting

| What the exporter reports | Cause | Fix |
|---|---|---|
| `Could not connect to any of the seed brokers`, `ETIMEDOUT` | No **TLS** option on a cluster that accepts TLS only, or an address the environment does not reach | Add the **TLS** option; check **Brokers** |
| `MessageSizeTooLarge` | A batch larger than the topic accepts | Raise **Largest batch of messages** of the topic, or lower **Batch Size** |
| `conflicting values` at deployment | **Flush Every** differs from **Flush Interval** | Give them the same value |

The logs of the aggregator say which destination fails: each line names it after `output:`.

## See also

- [Options Shared by Log Destinations](/infra/log-destinations/options)
- [CMS Topic Reference](/messaging/topics)
- [CMS User Reference](/messaging/users)
- [Throughput, Partitions and Brokers of a CMS Cluster](/messaging/throughput)
