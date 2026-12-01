---
title: CMS Cluster Reference
sidebar_position: 3
---

A **cluster** is a set of CMS brokers behind one Kafka bootstrap address, in one
[environment](/infra/environments). It is deployed as a `Cluster` resource of `cms.camelx.io/v1alpha1`,
run by the [operator of the environment](/infra/camel-messaging-service).

Procedure: [Create a Kafka Cluster](/messaging/create-cluster).

{/* screenshot: cms-cluster-overview */}

## Storage

Where the brokers keep topics, messages and accounts. One of three, chosen at creation and immutable.

| Storage | Fields | Brokers |
|---|---|---|
| **S3** | **Bucket name**, **Region**, **Access key** ([S3 Credentials](/config-sources/templates#s3-credentials)), **Provider address** for an S3 service other than AWS | Any number |
| **PostgreSQL** | **Address**, **Port**, **Database name**, **Credentials** ([Logging Basic Auth](/config-sources/templates#logging-basic-auth)) | Any number |
| **Local memory** | None: a SQLite file on an `emptyDir` volume | One |

The **Cluster Id** is the id under which the store keeps the data of the cluster,
`<namespace>-<name>` by default. A cluster created again with the same identifier on the same store
finds its topics, messages and users.

:::warning[Local memory is for development]
Its messages are lost when the broker restarts, and it cannot have more than one broker nor be
autoscaled. It cannot have SCRAM either: the operator refuses accounts that a restart would lose.
:::

## Security

| Field | What it does | Default |
|---|---|---|
| **Encrypt connections (TLS)** | TLS on the Kafka listener | Off |
| **Certificate** | A [TLS Certificate](/config-sources/templates#tls-certificate) configuration: `tls.crt`, `tls.key` and `ca.crt` | — |
| **Automatic certificate** | A cert-manager issuer that signs and renews the certificate, instead of a configuration | — |
| **Clients sign in** | SCRAM authentication. Not offered on **Local memory**. | Off |
| **Administrator account** | A [Kafka SASL Credentials](/config-sources/templates#kafka-sasl-credentials) configuration. Without it, the operator creates one. | Created |
| **Sign-in methods** | `SCRAM-SHA-256`, `SCRAM-SHA-512` | `SCRAM-SHA-512` |

:::danger[A cluster without TLS nor SCRAM is open]
It accepts any client that reaches it, in clear text. The console shows it as **Open**.
:::

## Brokers

| Field | What it is | Default |
|---|---|---|
| **Clients create topics** | Whether a client may create a topic that is not declared | Off |

The image of the brokers is the platform's: it is not a property of the cluster. Their number is
**Instances**, in [Resources](#resources). Brokers write their logs to standard output.

The storage cannot be changed after the creation: the edit panel shows the one chosen, locked.

## Deletion Policies

Set with their defaults at creation, and applied when the cluster is deleted.

| Policy | Values | Default |
|---|---|---|
| **Messages** | `Retain` keeps the data in the store; `Delete` removes it | `Retain` |
| **Users and topics** | `Block` refuses the deletion while any remains; `Cascade` deletes them; `Orphan` leaves them | `Block` |

With `Block`, the console counts the users and the topics of the cluster before it asks for a
confirmation, and says how many are left.

## Resources

**Instances** is the number of brokers (`spec.replicas`), `1` by default; the autoscaler sets it
instead when the cluster has one. The CPU and memory of each broker are **Reserved CPU**, **Reserved
Memory**, **Maximum CPU**, **Maximum Memory**; none is set by default.

Resources, Observability and Autoscaling are tabs next to the overview of the cluster.

## Observability

| Field | What it is | Default |
|---|---|---|
| **Metrics address** | The OTLP/HTTP endpoint of a collector. Without it, no metric is exported. | None |
| **Headers** | Sent with every export, in clear. `organization` and `stream-name` route the metrics for the collector of the platform. | None |
| **Service name** | The `service.name` of the metrics | The name of the broker |
| **Labels** | Resource attributes of every export. The namespace, the pod, the cluster name and its id are always set. | None |
| **Log detail** | `error`, `warn`, `info`, `debug` or `trace` | `warn` |

## Autoscaling

A HorizontalPodAutoscaler on the brokers, created by the operator.

| Field | What it is | Default |
|---|---|---|
| **Fewest servers** | `minReplicas` | `2` |
| **Most servers** | `maxReplicas` | `5` |
| **CPU target (%)** | Average CPU utilization, as a share of the reserved CPU | `80` when no target is set |
| **Memory target (%)** | Average memory utilization, as a share of the reserved memory | None |

A utilization target needs the matching reservation in [Resources](#resources), and a metrics
server in the cluster. Autoscaling is refused on **Local memory**.

## Status

| | |
|---|---|
| **State** | `Pending`, `Provisioning`, `Bootstrapping`, `Ready`, `Degraded` or `Deleting` |
| **Connection address** | `status.bootstrapServers`, as `host:port`: what clients connect to |
| Conditions | `StorageReady`, `TLSReady`, `Bootstrapped`, `BrokersReady`, and `Ready`, which sums them up. `Insecure` flags a cluster without TLS nor SCRAM, `DeletionBlocked` a deletion refused by its policy, `UpgradePending` a new image being rolled out. |

## See also

- [Kafka Messaging Model](/messaging/getting-start)
- [CMS User Reference](/messaging/users)
- [CMS Topic Reference](/messaging/topics)
