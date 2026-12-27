---
title: Kafka Messaging Model
sidebar_position: 1
---

**RMIA Event Streams** gives the applications of an [environment](/infra/environments)
Kafka brokers to publish and read messages. It is a diskless streaming service, API compatible
with Apache Kafka®. Any Kafka client connects to it, and the servers keep nothing on their own
disks.

## Diskless Servers

A Kafka broker usually owns its data, with partitions that live on its disks and are replicated
between brokers. An Event Streams server holds no data. Every server of a broker reads and writes the same store (an
S3 bucket or a PostgreSQL database), so the durability of the messages is the durability of that
store.

What follows from it:

- servers are added and removed without moving a partition, which is what makes
  [autoscaling](/messaging/clusters#autoscaling) on CPU and memory usable;
- a server that restarts loses nothing, since it kept nothing;
- there is no replication factor to choose, because the store replicates.

The exception is the **Local** storage, which has one server, on a disk of its own, or for development on a
volume that lives as long as its pod.

## Object Model

| | What it is | Kubernetes resource |
|---|---|---|
| [RMIA Event Streams](/infra/event-streams) | The service of an environment that runs its brokers. Activated once per environment. | the `cms-operator` release of the namespace |
| [Broker](/messaging/clusters) | A set of servers behind one bootstrap address, with its storage and its security | `Cluster` (`cms.camelx.io/v1alpha1`) |
| [User](/messaging/users) | A SCRAM account of a broker, with the Secret a client connects with | `User` |
| [Topic](/messaging/topics) | A topic of a broker, with its partitions and its configs | `Topic` |

A broker, a user and a topic are each deployed on their own. Each is one deployment request, with
its revisions, its policies and its instances. A user and a topic name their broker, and are listed
on the page of that broker.

## Environment Scope

A broker belongs to one environment. The operator of an environment watches the namespace of that
environment only, so a `Cluster`, a `User` or a `Topic` is run by the operator of the environment it
is deployed in, and never by another one.

The console lists the brokers of the environment chosen at the top of the page.

:::info[Messaging must be active in the environment]
Until [RMIA Event Streams](/infra/event-streams) is activated in an environment,
the console offers to activate it instead of creating a broker there.
:::

## Create a development broker

1. **Activate the service.** Open the environment, go to **Event Streams**, then **Activate Event
   Streams**, and **Apply**.
2. **Create a broker.** In **Event Streams › Brokers**, click **Create broker**, choose **Local**,
   give it a name and leave **Keep messages across restarts** off. In the access step, choose a
   gateway with a TLS access point and the certificate of the servers, then create it.
3. **Apply changes** on the page of the broker. Its **Service** block shows the **Connection
   address** once the server runs.
4. **Create a topic** on its **Topics** tab, then **Apply changes** on the page of the topic.

A client then connects to that address over TLS, without signing in, because a local storage not kept
across restarts has no accounts. For anything else than a trial, create a broker on another storage
and turn on [SCRAM](/messaging/clusters#security).

## Integrations that read and write topics

The template catalog holds complete integrations for Kafka, such as
[Scheduled HTTPS Poll to Kafka](/projects/templates/timer-http-to-kafka),
[Kafka Records to an HTTPS Service](/projects/templates/kafka-to-https) and
[PostgreSQL Change Data Capture to Kafka](/projects/templates/cdc-postgres-to-kafka). Each page lists
the Kafka properties to set for a broker with TLS and sign-in.

## See also

- [Create a Kafka Broker](/messaging/create-cluster)
- [Throughput, Partitions and Servers of an Event Streams Broker](/messaging/throughput)
- [Event Streams Broker Reference](/messaging/clusters)
