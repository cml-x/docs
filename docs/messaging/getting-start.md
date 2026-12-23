---
title: Kafka Messaging Model
sidebar_position: 1
---

**RMIA Event Streams** gives the applications of an [environment](/infra/environments)
Kafka clusters to publish and read messages. It is a diskless streaming service, API compatible
with Apache Kafka®. Any Kafka client connects to it, and the brokers keep nothing on their own
disks.

## Diskless Brokers

A Kafka broker usually owns its data, with partitions that live on its disks and are replicated between
brokers. An Event Streams broker holds no data. Every broker of a cluster reads and writes the same store (an
S3 bucket or a PostgreSQL database), so the durability of the messages is the durability of that
store.

What follows from it:

- brokers are added and removed without moving a partition, which is what makes
  [autoscaling](/messaging/clusters#autoscaling) on CPU and memory usable;
- a broker that restarts loses nothing, since it kept nothing;
- there is no replication factor to choose, because the store replicates.

The exception is the **Local** storage, which has one broker, on a disk of its own, or for development on a
volume that lives as long as its pod.

## Object Model

| | What it is | Kubernetes resource |
|---|---|---|
| [RMIA Event Streams](/infra/event-streams) | The service of an environment that runs its clusters. Activated once per environment. | the `cms-operator` release of the namespace |
| [Cluster](/messaging/clusters) | A set of brokers behind one bootstrap address, with its storage and its security | `Cluster` (`cms.camelx.io/v1alpha1`) |
| [User](/messaging/users) | A SCRAM account of a cluster, with the Secret a client connects with | `User` |
| [Topic](/messaging/topics) | A topic of a cluster, with its partitions and its configs | `Topic` |

A cluster, a user and a topic are each deployed on their own. Each is one deployment request, with
its revisions, its policies and its instances. A user and a topic name their cluster, and are listed
on the page of that cluster.

## Environment Scope

A cluster belongs to one environment. The operator of an environment watches the namespace of that
environment only, so a `Cluster`, a `User` or a `Topic` is run by the operator of the environment it
is deployed in, and never by another one.

The console lists the clusters of the environment chosen at the top of the page.

:::info[Messaging must be active in the environment]
Until [RMIA Event Streams](/infra/event-streams) is activated in an environment,
the console offers to activate it instead of creating a cluster there.
:::

## Create a development cluster

1. **Activate the service.** Open the environment, go to **Event Streams**, then **Activate Event
   Streams**, and **Apply**.
2. **Create a cluster.** In **Event Streams › Clusters**, click **Create cluster**, choose **Local**,
   give it a name and leave **Keep messages across restarts** off. In the access step, choose a
   gateway with a TLS access point and the certificate of the brokers, then create it.
3. **Apply changes** on the page of the cluster. Its **Service** block shows the **Connection
   address** once the broker runs.
4. **Create a topic** on its **Topics** tab, then **Apply changes** on the page of the topic.

A client then connects to that address over TLS, without signing in, because a local storage not kept
across restarts has no accounts. For anything else than a trial, create a cluster on another storage
and turn on [SCRAM](/messaging/clusters#security).

## Integrations that read and write topics

The template catalog holds complete integrations for Kafka, such as
[Scheduled HTTPS Poll to Kafka](/projects/templates/timer-http-to-kafka),
[Kafka Records to an HTTPS Service](/projects/templates/kafka-to-https) and
[PostgreSQL Change Data Capture to Kafka](/projects/templates/cdc-postgres-to-kafka). Each page lists
the Kafka properties to set for a cluster with TLS and sign-in.

## See also

- [Create a Kafka Cluster](/messaging/create-cluster)
- [Throughput, Partitions and Brokers of an Event Streams Cluster](/messaging/throughput)
- [Event Streams Cluster Reference](/messaging/clusters)
