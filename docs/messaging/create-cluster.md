---
title: Create a Kafka Cluster
sidebar_position: 2
---

Create a [CMS cluster](/messaging/clusters) on S3 or PostgreSQL, with TLS and SCRAM, then a user and
a topic for a first client.

## Use cases

- Give the integrations of an environment a Kafka cluster that survives the restart of its brokers.
- Replace a development cluster on **Local memory** by one whose messages are kept.

## Prerequisites

- The [Camel Messaging Service](/infra/camel-messaging-service) is active in the environment.
- For S3: a bucket, its region, and an [S3 Credentials](/config-sources/templates#s3-credentials)
  configuration made available to the environment.
- For PostgreSQL: a database, and a [Logging Basic Auth](/config-sources/templates#logging-basic-auth)
  configuration with its user name and password.
- For TLS: a [TLS Certificate](/config-sources/templates#tls-certificate) configuration holding the
  certificate of the brokers, its key and the authority that signed it.

## Procedure

{/* screenshot: cms-create-storage */}

1. Choose the environment at the top of the page, then open **Camel Messaging › Clusters** and
   click **Create cluster**.
2. **Step 1 — storage.** Choose **S3** or **PostgreSQL**. The storage of a cluster cannot be changed
   afterwards.

{/* screenshot: cms-create-settings */}

3. **Step 2 — settings.** Give the name of the cluster, fill the fields of the storage, then under
   **Security** turn on **Encrypt connections (TLS)** and pick the certificate, and turn on **Clients
   sign in**.
4. Click **Create cluster**. The page of the cluster opens, and says that it was created.
5. Click **Apply changes** to deploy it in the environment.
6. On the **Users** tab, **Create user**, then **Apply changes** on the page of the user.
7. On the **Topics** tab, **Create topic**, then **Apply changes** on the page of the topic.

## Parameters

| Field | What it is |
|---|---|
| **Name** | The name of the `Cluster` resource. Users and topics refer to it. |
| **Bucket name**, **Region** | The S3 bucket every broker reads and writes. |
| **Access key** | An [S3 Credentials](/config-sources/templates#s3-credentials) configuration. |
| **Provider address** | The endpoint of an S3 service other than AWS. |
| **Address**, **Port**, **Database name** | The PostgreSQL database every broker reads and writes. |
| **Credentials** | A [Logging Basic Auth](/config-sources/templates#logging-basic-auth) configuration: the user name and password of the database. |
| **Encrypt connections (TLS)**, **Certificate** | TLS on the Kafka listener, with a [TLS Certificate](/config-sources/templates#tls-certificate) configuration. |
| **Clients sign in**, **Administrator account** | SCRAM authentication. Without an administrator account, the operator creates one. |
| **Messages**, **Users and topics** | The [deletion policies](/messaging/clusters#deletion-policies) of the cluster. |

The number of brokers, topic auto-creation and the broker image are set afterwards, with **Edit** on
the page of the cluster.

## Verification

- The **Properties** block of the cluster shows the state `Ready`, and the conditions `StorageReady`,
  `TLSReady`, `BrokersReady` and `Ready` are true.
- The **Service** block shows the **Connection address**: the bootstrap server of the cluster.
- The user shows a **Connection configuration**: the Secret a client connects with.

## Behavior and limits

- The storage and the data identifier of a cluster are immutable.
- A cluster on **Local memory** has one broker and loses its messages when that broker restarts.
- A cluster with SCRAM starts a temporary broker without authentication while it creates its
  administrator: a NetworkPolicy keeps it to the namespace of the operator, which needs a CNI that
  enforces NetworkPolicies.
- Deleting a cluster that still has users or topics is refused, unless its deletion policy says
  otherwise.

## See also

- [CMS Cluster Reference](/messaging/clusters)
- [CMS User Reference](/messaging/users)
- [CMS Topic Reference](/messaging/topics)
