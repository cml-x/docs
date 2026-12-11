---
title: Throughput, Partitions and Brokers of a CMS Cluster
sidebar_position: 2
---

What sets the write and read rates of a [CMS cluster](/messaging/clusters), what adding brokers
changes, and how consumer groups behave when their members reach different brokers. The figures
come from one test campaign on a cluster of two brokers on S3 storage; they give orders of
magnitude, measured once.

## One Broker as Seen by Clients

Every broker of a cluster answers with the same broker id and announces the same address, the one
of its [access](/messaging/clusters#access). A Metadata request therefore lists one broker, leader
of every partition, with a replication factor of 1, whatever the number of brokers.

This is not a lack of redundancy: no broker keeps data, and any broker serves any partition from the
shared store (see [Diskless Brokers](/messaging/getting-start#diskless-brokers)). The gateway
spreads the connections of the clients among the brokers, and keeps each connection on the broker
it reached.

## What Limits Writes and Reads

A write is accepted once its batch is in the store. On S3, every batch is one request, which takes tens
to hundreds of milliseconds depending on the distance between the brokers and the bucket. A broker writes the partitions
of a request in parallel, so the rate of one producer depends on two settings more than on anything
else:

- the size of its batches: `batch.size` and `linger.ms` on the producer;
- the number of partitions it writes to.

Measured with one producer outside the platform, through the public gateway, 1 KiB records:

| Topic | Producer settings | Records written per second |
|---|---|---|
| 2 partitions | Defaults | 89 |
| 2 partitions | `batch.size=1048576`, `linger.ms=100` | 739 |
| 6 partitions | `batch.size=1048576`, `linger.ms=100` | 2,195 |

One consumer read the 2-partition topic at 310 to 420 records per second.

A producer that sends without keys fills only some of the partitions: the Kafka client keeps a
partition until its batch is full. In the 6-partition test, 4 partitions received the 12,000
records and 2 stayed empty. Keys, or a larger number of records, spread them.

## What More Brokers Change

| Clients | Effect of a second broker |
|---|---|
| One producer or one consumer | None on its rate: its connection stays on one broker |
| Many clients at once | Their connections are spread, so the CPU and network of each broker are shared by fewer clients |
| Any | A broker that stops leaves the others answering, with nothing to recover |

Two brokers can write to the same partition: in the tests, both did, with no record lost and no gap
in the offsets. Whether this raises the rate of one partition was not measured. To raise the rate of a topic, add partitions and enlarge the batches;
add brokers for availability and for many clients at once, or let
[autoscaling](/messaging/clusters#autoscaling) do it on CPU and memory.

## Consumer Groups Across Brokers

The members of a group may reach different brokers and still form one group. Tested with six consumers of one group on a 6-partition
topic, four of them reading through one broker and two through the other:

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
