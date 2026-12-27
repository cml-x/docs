---
title: Event Streams Broker Reference
sidebar_position: 3
---

A **broker** is a set of Event Streams servers behind one Kafka bootstrap address, in one
[environment](/infra/environments). It is deployed as a `Cluster` resource of `cms.camelx.io/v1alpha1`,
run by the [operator of the environment](/infra/event-streams).

The console lists brokers under **Event Streams › Brokers**, as cards, with the topics of the
environment listed under them.

Procedure: [Create a Kafka Broker](/messaging/create-cluster).

{/* screenshot: cms-cluster-overview */}

## Storage

Where the servers keep topics, messages and accounts. One of three, chosen at creation and immutable.

| Storage | Fields | Servers |
|---|---|---|
| **S3** | **Bucket name**, **Region**, **Access key** ([S3 Credentials](/config-sources/templates#s3-credentials)), **Provider address** for an S3 service other than AWS | Any number |
| **PostgreSQL** | **Address**, **Port**, **Database name**, **Credentials** ([Username and Password](/config-sources/templates#username-and-password)) | Any number |
| **Local** | **Keep messages across restarts**, and a size, for a SQLite file on a disk of that size (a PersistentVolumeClaim with the default storage class), or on an `emptyDir` volume limited to that size (500Mi without one) | One |

The **Cluster Id**, under which the store keeps the data of the broker, is not a field. It is a hash
of the name of the broker and the kind of its storage (`local`, `s3` or `postgres`). A broker
created again with the same name and the same kind of storage, on the same store, finds its topics,
messages and users.

:::warning[A local storage not kept is for development]
Its messages are lost when the server restarts. It cannot have SCRAM. The operator refuses accounts
that a restart would lose, so the console offers no sign-in, and no users, on it. A local storage
has one server and cannot be autoscaled, kept or not.
:::

## Choosing a Storage

The storage cannot be changed once the broker exists, so it is the first decision. It follows from
how many servers the broker will need and from where its messages should live.

| Situation | Storage |
|---|---|
| A broker for development or a test, whose messages can be lost | **Local**, not kept across restarts |
| A small broker that one server serves, without a bucket or a database at hand | **Local**, kept on a disk |
| A broker that must grow and shrink with its load, or survive the loss of a node | **S3** |
| A team that already runs and backs up a PostgreSQL database | **PostgreSQL** |

With S3 or PostgreSQL, every write of a message waits for the store, and the **Storage Write Duration**
chart of the [metrics](#metrics) shows how long. A bucket in the same region as the broker keeps
that time low. A local storage on a disk stays on one server and cannot be autoscaled, and it is
deleted with its broker.

## Access

Every broker is reached through a TLS access point of a [gateway](/api-manager/gateway) of the
environment, at one address that its servers announce to every client, those of the platform
included. The gateway decides whether the broker is public or internal. A public gateway makes it
reachable from outside the platform, and an internal one keeps it inside.

| Field | What it does | Default |
|---|---|---|
| **Gateway and access point** | A TLS access point of a gateway of the environment, and the host name when it has no domain | — |
| **Certificate** | The [TLS Certificate](/config-sources/templates#tls-certificate) or Issued Certificate configuration the servers present, which covers the name of the broker | — |

The name of the broker is the domain of the access point, `<cluster>-<environment>.<domain>` under
a wildcard domain, or the host name typed for an access point without domain. The port is 443 on a
gateway published by Traefik, the port of the access point otherwise. A `TLSRoute` on the access
point passes the connections to the Service of the broker by SNI, and the servers terminate TLS.
The status gives the address in `bootstrapServers`.

## Security

Connections always use TLS, with the certificate of the access.

| Field | What it does | Default |
|---|---|---|
| **Clients sign in** | SCRAM authentication. Not offered on a local storage not kept across restarts. | Off |
| **Sign-in methods** | `SCRAM-SHA-256`, `SCRAM-SHA-512` | `SCRAM-SHA-512` |

With sign-in, the operator creates the administrator account in the Secret `<cluster>-admin`. Its
name is a hash of the application and the broker, and it is not a field.

:::danger[A broker without sign-in accepts every client that reaches it]
On a public gateway, that is anyone on the Internet who knows its address.
:::

## Recommended Settings

For a broker that applications depend on:

- Turn on **Clients sign in** on every broker behind a public gateway. Without it, anyone who
  knows the address can read and write its topics.
- Take its certificate from an [Issued Certificate](/config-sources/templates#issued-certificate)
  configuration, so that it is renewed before it expires.
- Keep the default deletion policies, with messages kept and deletion refused while users or topics remain.
- Declare its topics in the console rather than letting clients create them, since a declared topic keeps
  the partitions and the retention chosen for it.

## Servers

| Field | What it is | Default |
|---|---|---|
| **Clients create topics** | Whether a client may create a topic that is not declared | Off |

The image of the servers is the platform's and is not a property of the broker. Their number is
**Replicas**, in [Autoscaling](#autoscaling). Servers write their logs to standard output.

Clients see one Kafka broker whatever the number of servers, because every server answers with the
same broker id and the address of the access. More servers serve more clients at once; the rate of one client depends on the size of its
batches, which the topic's `max.message.bytes` bounds. See
[Throughput, Partitions and Servers](/messaging/throughput).

The storage cannot be changed after the creation, and the edit panel shows the one chosen, locked.

## Deletion Policies

Set with their defaults at creation, and applied when the broker is deleted.

| Policy | Values | Default |
|---|---|---|
| **Messages** | `Retain` keeps the data in the store; `Delete` removes it. Not offered on a local storage, whose data is always deleted with the broker. | `Retain` |
| **Users and topics** | `Block` refuses the deletion while any remains; `Cascade` deletes them; `Orphan` leaves them | `Block` |

With `Block`, the console counts the users and the topics of the broker before it asks for a
confirmation, and says how many are left.

## Resources

The CPU and memory of each server:

| Field | What it is | Default |
|---|---|---|
| **Reserved CPU** | `resources.requests.cpu` | `100m` |
| **Reserved Memory** | `resources.requests.memory` | `128Mi` |
| **Maximum CPU** | `resources.limits.cpu` | `500m` |
| **Maximum Memory** | `resources.limits.memory` | `512Mi` |

The defaults are those of the smallest server.

Resources and Autoscaling are tabs next to the overview of the broker.

## Metrics

A broker has no setting for its metrics. As gateways do, its servers send them to the collector of
the platform, which stores them in [RMIA Observe](/monitoring/metrics), from what the broker
belongs to:

| `spec.telemetry` | Value |
|---|---|
| `endpoint` | `http://otel-collector.monitoring.svc.cluster.local:4318`, OTLP over HTTP, the only protocol of the servers |
| `headers.organization` | The business unit of the broker |
| `headers.stream-name` | Its environment |
| `serviceName` | The name of the broker |
| `resourceAttributes` | `service.namespace` and `deployment.environment`, the environment. The operator adds the namespace, the pod, the broker name and its id. |

The servers log at the `warn` level.

## Autoscaling

The number of servers is **Replicas** (`spec.replicas`) while **Autoscaling** is off, or is set by a
HorizontalPodAutoscaler created by the operator once it is on. The fields of the autoscaler show
when it is on.

| Field | What it is | Default |
|---|---|---|
| **Replicas** | The number of servers, while autoscaling is off | `1` |
| **Autoscaling** | Whether the autoscaler sets the number of servers | Off |
| **Minimum replicas** | `minReplicas` | `2` |
| **Maximum replicas** | `maxReplicas` | `5` |
| **CPU target** | Average CPU utilization, as a share of the reserved CPU, from 50% to 90%, or no target | `80%` |
| **Memory target** | Average memory utilization, as a share of the reserved memory, from 50% to 90%, or no target | `80%` |

A utilization target needs the matching reservation in [Resources](#resources), and a metrics
server in the broker. Autoscaling is refused on a local storage.

## Status

| | |
|---|---|
| **State** | `Pending`, `Provisioning`, `Bootstrapping`, `Ready`, `Degraded` or `Deleting` |
| **Connection address** | `status.bootstrapServers`, as `host:port`, which is what clients connect to |
| Conditions | `StorageReady`, `TLSReady`, `Bootstrapped`, `BrokersReady`, and `Ready`, which sums them up. `Insecure` flags a broker without TLS nor SCRAM, `DeletionBlocked` a deletion refused by its policy, `UpgradePending` a new image being rolled out. |

## See also

- [Kafka Messaging Model](/messaging/getting-start)
- [Throughput, Partitions and Servers of an Event Streams Broker](/messaging/throughput)
- [Event Streams User Reference](/messaging/users)
- [Event Streams Topic Reference](/messaging/topics)
