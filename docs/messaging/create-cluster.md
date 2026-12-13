---
title: Create a Kafka Cluster
sidebar_position: 2
---

Create an [Event Streams cluster](/messaging/clusters) on S3 or PostgreSQL, reached through a gateway access
point with TLS and SCRAM, then a user and a topic for a first client.

## Use cases

- Give the integrations of an environment a Kafka cluster that survives the restart of its brokers.
- Replace a development cluster on a local storage not kept by one whose messages are kept.
- Let clients outside the platform produce and consume, with a cluster behind a public gateway.

## Prerequisites

- [RMIA Event Streams](/infra/event-streams) is active in the environment.
- For S3, a bucket, its region, and an [S3 Credentials](/config-sources/templates#s3-credentials)
  configuration made available to the environment.
- For PostgreSQL, a database, and a [Username and Password](/config-sources/templates#username-and-password)
  configuration with its user name and password.
- A [gateway](/api-manager/gateway) of the environment with a TLS access point, public to reach the
  cluster from outside the platform, internal otherwise.
- A [TLS Certificate](/config-sources/templates#tls-certificate) configuration holding the
  certificate of the brokers, its key and the authority that signed it, whose names cover the name
  of the cluster.

## Procedure

{/* screenshot: cms-create-storage */}

1. Choose the environment at the top of the page, then open **Event Streams › Clusters** and
   click **Create cluster**. The creation page goes step by step; **Back** returns to the previous
   step without losing what was typed.
2. **Cluster type.** Choose **S3**, **PostgreSQL** or **Local**, then **Continue**. The storage of a
   cluster cannot be changed afterwards, and it decides the steps that follow.
3. **General.** Give the name of the cluster. Its alias, its description and **Clients create
   topics** are under **Advanced options**.
4. **Storage.** The fields of the storage chosen. With **Local**, turn on **Keep messages across
   restarts** for a disk of the size chosen.

{/* screenshot: cms-create-access */}

5. **Access and security.** Choose the gateway and its TLS access point (and type the host name if
   the access point has no domain), then the certificate. The page shows the address every client
   connects to. Below, turn on **Clients sign in**; a local storage not kept across restarts has no
   sign-in, and the step then asks the access only.
6. **Deletion.** What deleting the cluster does to its messages, its users and its topics.
7. Click **Create cluster**. The page of the cluster opens, and says that it was created.
8. Click **Apply changes** to deploy it in the environment.
9. On the **Users** tab, **Create user**, then **Apply changes** on the page of the user.
10. On the **Topics** tab, **Create topic**, then **Apply changes** on the page of the topic.

## Parameters

| Field | What it is |
|---|---|
| **Name** | The name of the `Cluster` resource. Users and topics refer to it. |
| **Bucket name**, **Region** | The S3 bucket every broker reads and writes. |
| **Access key** | An [S3 Credentials](/config-sources/templates#s3-credentials) configuration. |
| **Provider address** | The endpoint of an S3 service other than AWS. |
| **Address**, **Port**, **Database name** | The PostgreSQL database every broker reads and writes. |
| **Credentials** | A [Username and Password](/config-sources/templates#username-and-password) configuration, with the user name and password of the database. |
| **Keep messages across restarts**, **Disk size** | On a local storage, a disk of that size, or a temporary directory limited to it. Sign-in needs the disk. |
| **Clients sign in** | SCRAM authentication. The operator creates the administrator account. |
| **Gateway and access point** | A TLS access point. The name of the cluster is its domain, `<cluster>-<environment>.<domain>` under a wildcard, or the host name typed when it has no domain. |
| **Certificate** | The [TLS Certificate](/config-sources/templates#tls-certificate) configuration the brokers present for that name. |
| **Messages**, **Users and topics** | The [deletion policies](/messaging/clusters#deletion-policies) of the cluster. |

The number of brokers is set afterwards, in the **Autoscaling** tab of the cluster. The broker image and the data identifier are not fields.

## Verification

- The **Properties** block of the cluster shows the state `Ready`, and the conditions `StorageReady`,
  `TLSReady`, `BrokersReady` and `Ready` are true.
- The **Service** block shows the **Connection address**, the address of the access, where a client
  connects with TLS and the authority of the certificate.
- The user shows a **Connection configuration**, the Secret a client connects with.

## Behavior and limits

- The storage and the data identifier of a cluster are immutable.
- A cluster on a local storage has one broker; not kept across restarts, it loses its messages when that broker restarts, and has no sign-in nor users.
- A local storage is deleted with its cluster.
- A cluster with SCRAM starts a temporary broker without authentication while it creates its
  administrator. A NetworkPolicy keeps it to the namespace of the operator, which needs a CNI that
  enforces NetworkPolicies.
- Deleting a cluster that still has users or topics is refused, unless its deletion policy says
  otherwise.
- A cluster announces one address, the one of its access, to every client, those of the platform
  included. The gateway passes the connections through to the brokers by the name the client asks
  for (SNI), and the brokers terminate TLS. A gateway published by Traefik takes them on port 443.
- The gateway makes the cluster public or internal, and a cluster cannot be both.
- Under a wildcard domain, the name of the cluster needs a DNS record of its own.

## See also

- [Event Streams Cluster Reference](/messaging/clusters)
- [Event Streams User Reference](/messaging/users)
- [Event Streams Topic Reference](/messaging/topics)
