---
title: Throughput, Partitions and Brokers of a CMS Cluster
sidebar_position: 2
---

What sets the write and read rates of a [CMS cluster](/messaging/clusters) on S3, how to size a
cluster and configure its topics, producers and consumers for a goal, and the measurements these
recommendations come from. The measurements are given with their inputs, so that a test of another
cluster can be compared with them.

## One Broker as Seen by Clients

Every broker of a cluster answers with the same broker id and announces the same address, the one
of its [access](/messaging/clusters#access). A Metadata request therefore lists one broker, leader
of every partition, with a replication factor of 1, whatever the number of brokers.

This is not a lack of redundancy: no broker keeps data, and any broker serves any partition from the
shared store (see [Diskless Brokers](/messaging/getting-start#diskless-brokers)). The gateway
spreads the connections of the clients among the brokers, and keeps each connection on the broker
it reached.

## What Limits Writes

A write is accepted once its batch is in the store. For every batch, the broker makes two writes to
the bucket, one after the other: a conditional update of the position of the partition, which gives
the batch its offsets, then the object that holds the batch. A batch therefore has a fixed cost of
about a quarter of a second, whatever its size, and three facts follow from it:

- **The size of the batches sets the rate.** A batch of 1 MiB costs almost as much as a batch of
  100 KiB. Larger batches carry more messages for the same cost: in the measurements, batches of
  up to 8 MiB more than doubled the rate of batches of 1 MiB.
- **The batches of one request are written one after the other.** A producer request that carries
  batches for three partitions takes about three times as long as one that carries one batch.
  Larger requests without larger batches only lengthen the wait.
- **Two producers that write to the same partition wait on each other**, since each batch updates
  the position of the partition. Partitions add parallelism only when they are written through
  several connections.

A batch is at most the `max.message.bytes` of its topic: 1 MiB plus 12 bytes by default, as in
Kafka. Larger batches need the topic to accept them.

The broker itself is not the limit: under every load measured, a broker used less than a tenth of a
CPU. The gateway adds less than 5 ms to a request, once its connection is open.

## What More Brokers Change

| Clients | Effect of a second broker |
|---|---|
| One producer or one consumer | None on its rate: its connection stays on one broker |
| Many clients at once | Their connections are spread, so the work of each broker is shared by fewer clients |
| Any | A broker that stops leaves the others answering, with nothing to recover |

Add brokers for availability and for many clients at once, or let
[autoscaling](/messaging/clusters#autoscaling) do it on CPU and memory. To raise the rate of a
topic, enlarge its batches.

## Configure a Topic

| Goal | `max.message.bytes` | Partitions |
|---|---|---|
| Messages that must go out fast, at a low rate | Default (1 MiB) | As many as the consumers that read in parallel |
| A high rate, a delay of a few seconds accepted | 4 to 8 MiB (`4194316` to `8388620`) | As many as the producer connections and the consumers that read in parallel |
| Order of all messages kept | Default, or larger for a high rate | 1, or one per key when the order is per key |

The console sets the partitions of a topic when it is created, and they cannot be changed. It does
not offer `max.message.bytes`: set it with Kafka's tools, for example
`kafka-configs.sh --alter --entity-type topics --entity-name <topic> --add-config max.message.bytes=8388620`.
The operator only manages the configs that its `Topic` declares, and leaves this one as set.

## Configure Producers

| Goal | `batch.size` | `linger.ms` | `max.request.size` | `buffer.memory` |
|---|---|---|---|---|
| Low delay per message | Default (16 KiB) to 1 MiB | `0` to `20` | Default (1 MiB) | Default (32 MiB) |
| High rate | The `max.message.bytes` of the topic, 4 to 8 MiB | `200` to `500` | At least `batch.size` plus 1 KiB | `67108864` (64 MiB) or more |
| Order kept for a key | As above, with a key on every message | As above | As above | As above |

- **Raise `batch.size` and `max.message.bytes` together.** A batch larger than the topic accepts is
  refused with `MESSAGE_TOO_LARGE`.
- **Do not raise `max.request.size` alone.** It lets a request carry more batches, which the broker
  writes one after the other: in the measurements, the rate went down and the delay doubled.
- **Expect seconds, not milliseconds, under load.** A batch waits for the two writes of the batch
  before it, so a producer that sends faster than the cluster writes fills its buffer. In the
  measurements, the delay of a message was 5 to 10 seconds under full load.
- **Use several producer instances for a rate above one connection's.** A producer has one
  connection to the cluster, and its batches go one after the other.
- **Send with keys to fill every partition.** Without keys, the Kafka client fills one partition at a
  time; in a test, 2 of 6 partitions stayed empty.

## Configure Consumers

| Goal | `max.partition.fetch.bytes` | `fetch.min.bytes` / `fetch.max.wait.ms` | Members of a group |
|---|---|---|---|
| Low delay per message | Default (1 MiB) | Defaults (1 byte, 500 ms) | As many as the partitions read in parallel |
| High rate | At least the `max.message.bytes` of the topic | `1048576` / `500` | Up to the number of partitions |

- **Read with as many members as partitions** for the highest rate: a partition is read by one
  member of a group at a time, and a member beyond the number of partitions waits.
- **Let `max.partition.fetch.bytes` hold a whole batch.** The broker sends whole batches, and every
  object read from the bucket takes about 50 ms.
- **Commit after processing, or process idempotently.** A member stopped abruptly does not commit
  its last offsets, and the member that takes its partition over reads them again (see
  [Consumer Groups Across Brokers](#consumer-groups-across-brokers)).

## Size a Cluster

| Need | Settings to start from | Rate measured |
|---|---|---|
| Up to 1,000 messages per second, low delay | 2 brokers, default topic settings, batches of 1 MiB | 89 messages per second for one producer with defaults, 739 with batches of 1 MiB |
| Up to 6,000 messages per second | 2 brokers, batches of 1 MiB, 4 producer connections or more | 5,854 to 7,229 messages per second |
| Up to 15,000 messages per second | 2 brokers, `max.message.bytes` and `batch.size` of 4 to 8 MiB, 4 producer connections | 13,333 to 16,000 messages per second |
| Above | Not measured: add producer connections and partitions, and measure | — |

The rates are for messages of 1 KiB; with larger messages the rate in messages goes down and the
rate in bytes stays about the same. They depend on how far the bucket is from the brokers: every
batch pays two writes to it.

## Measurements

### Inputs

| | |
|---|---|
| Cluster | 2 brokers, no CPU or memory reservation, S3 storage, TLS without sign-in, public gateway |
| Store | One bucket; a write took 56 ms on average at rest and 65 to 73 ms under load |
| Producers | `kafka-producer-perf-test` (Kafka 3.9.1), run as pods of the same Kubernetes cluster, through the public gateway; one connection each |
| Messages | 1 KiB, no key, no compression, `acks=all` |
| Single-client tests | Kafka 4.3.2 tools from a workstation about 10 ms from the gateway |

### Partitions and Producers

Batches of 1 MiB (`batch.size=1048576`, `linger.ms=100`), requests of 1 MiB:

| Topic | Producers | Messages | Rate | Delay (avg) |
|---|---|---|---|---|
| 1 partition | 4 | 240,000 | 5,854 messages/s (5.7 MiB/s) | 8.6 s |
| 10 partitions | 4 | 400,000 | 6,557 messages/s (6.4 MiB/s) | 8.9 s |
| 50 partitions | 4 | 400,000 | 6,154 messages/s (6.0 MiB/s) | 9.5 s |
| 50 partitions | 6 | 600,000 | 7,229 messages/s (7.1 MiB/s) | 10.2 s |

### Request and Batch Sizes

4 producers, 400,000 messages each run:

| Topic | Producer settings | Rate | Delay (avg) | Request at the broker |
|---|---|---|---|---|
| 10 partitions | `batch.size` 1 MiB, `max.request.size` 1 MiB | 7,018 messages/s (6.9 MiB/s) | 7.9 s | 0.9 MiB in 263 ms |
| 10 partitions | `batch.size` 1 MiB, `max.request.size` 8 MiB | 5,970 messages/s (5.8 MiB/s) | 17.6 s | 2.7 MiB in 711 ms |
| 1 partition, `max.message.bytes` 8 MiB | `batch.size` 8 MiB, `linger.ms` 500, `max.request.size` 8 MiB | 16,000 messages/s (15.6 MiB/s) | 5.6 s | 4.4 MiB in 427 ms |
| 10 partitions, `max.message.bytes` 4 MiB | `batch.size` 4 MiB, `linger.ms` 500, `max.request.size` 16 MiB | 13,333 messages/s (13.0 MiB/s) | 6.0 s | 5.2 MiB in 585 ms |

### One Client

| Test | Result |
|---|---|
| One producer, defaults, 2 partitions | 89 messages/s |
| One producer, batches of 1 MiB, 2 partitions | 739 messages/s |
| One producer, batches of 1 MiB, 6 partitions | 2,195 messages/s; 2 of the 6 partitions stayed empty, as no message had a key |
| One consumer, 2 partitions | 310 to 420 messages/s |
| A request that reads no storage (ApiVersions) | 9.9 ms round trip, the same as a ping to the gateway |

The rates of one run can differ by half from those of another: compare runs made the same day.

## Consumer Groups Across Brokers

The members of a group may reach different brokers and still form one group. Tested with six
consumers of one group on a 6-partition topic, four of them reading through one broker and two
through the other:

- each member received its own partitions;
- a member stopped without leaving the group had its partition taken over once its session expired
  (45 seconds by default);
- the 12,000 records were all read, none twice, with no gap.

A member stopped abruptly does not commit its last offsets: whoever takes its partition over reads
again what it had read since its last commit (450 records in a test on a 2-partition topic). This is
Kafka's usual at-least-once delivery; a consumer that commits after processing, or that processes
idempotently, is not affected.

## Message Metrics

Each broker counts the records and bytes it writes and sends, per topic, from its start: the counters
are those of one broker, and start again at zero when it restarts. The
[Messages charts](/monitoring/metrics#messaging-cluster-metrics) show their rate over five minutes,
summed over the brokers, so a test of a few seconds shows as a short, low peak.

A broker puts the counters of a topic at zero when it starts, when the topic is created, and when a
client asks for its metadata. A topic created and written to within one export interval (one minute)
may still miss its first batch in the charts.

## See also

- [Kafka Messaging Model](/messaging/getting-start)
- [CMS Cluster Reference](/messaging/clusters)
- [CMS Topic Reference](/messaging/topics)
- [Troubleshoot Telemetry](/troubleshooting/monitoring)
