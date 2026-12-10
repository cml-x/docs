---
title: Create a Kafka Cluster
sidebar_position: 2
---

Create a [CMS cluster](/messaging/clusters) on S3 or PostgreSQL, with TLS and SCRAM, then a user and
a topic for a first client.

## Use cases

- Give the integrations of an environment a Kafka cluster that survives the restart of its brokers.
- Replace a development cluster on a local storage not kept by one whose messages are kept.
- Let clients outside the platform produce and consume, through a gateway of the environment.

## Prerequisites

- The [Camel Messaging Service](/infra/camel-messaging-service) is active in the environment.
- For S3: a bucket, its region, and an [S3 Credentials](/config-sources/templates#s3-credentials)
  configuration made available to the environment.
- For PostgreSQL: a database, and a [Username and Password](/config-sources/templates#username-and-password)
  configuration with its user name and password.
- For TLS: a [TLS Certificate](/config-sources/templates#tls-certificate) configuration holding the
  certificate of the brokers, its key and the authority that signed it.
- For access from outside the platform: a [gateway](/api-manager/gateway) of the environment with a
  TLS access point, and a TLS Certificate configuration whose names cover the
  public name of the cluster and its names in the platform (`<cluster>.<namespace>.svc`).

## Procedure

{/* screenshot: cms-create-storage */}

1. Choose the environment at the top of the page, then open **Camel Messaging › Clusters** and
   click **Create cluster**.
2. **Storage.** Choose **S3**, **PostgreSQL** or **Local**. The storage of a cluster cannot be
   changed afterwards. With **Local**, the next step asks whether the messages are kept across
   restarts, on a disk of the size chosen.

{/* screenshot: cms-create-settings */}

3. **Settings.** Give the name of the cluster. The **Configuration** tab holds the required fields
   of the storage. In the **Advanced** tab, the optional fields of the storage, then under
   **Security** turn on **Encrypt connections (TLS)** and pick the certificate, and turn on **Clients
   sign in**.
   To reach the cluster from outside the platform, turn on **Reachable from outside the platform**
   under **Access from outside the platform** in the **Advanced** tab, choose the gateway and its
   TLS access point (and type the host name if the access point has no domain), then the
   certificate. The panel shows the address clients connect to.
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
| **Credentials** | A [Username and Password](/config-sources/templates#username-and-password) configuration: the user name and password of the database. |
| **Encrypt connections (TLS)**, **Certificate** | TLS on the Kafka listener, with a [TLS Certificate](/config-sources/templates#tls-certificate) configuration. |
| **Keep messages across restarts**, **Disk size** | Local: a disk of that size, or a temporary directory limited to it. Sign-in needs the disk. |
| **Clients sign in** | SCRAM authentication. The operator creates the administrator account. |
| **Gateway and access point** | A TLS access point. The public name is its domain, `<cluster>-<environment>.<domain>` under a wildcard, or the host name typed when it has no domain. |
| **Certificate** (access from outside) | The certificate every broker presents, inside the platform and outside. It replaces the certificate of **Security**. |
| **Messages**, **Users and topics** | The [deletion policies](/messaging/clusters#deletion-policies) of the cluster. |

Topic auto-creation is set afterwards, with **Edit** on the page of the cluster, and the number of
brokers in its **Autoscaling** tab. The broker image and the data identifier are not fields.

## Verification

- The **Properties** block of the cluster shows the state `Ready`, and the conditions `StorageReady`,
  `TLSReady`, `BrokersReady` and `Ready` are true.
- The **Service** block shows the **Connection address**: the bootstrap server of the cluster.
- With access from outside, the condition `ExternalBrokersReady` is true, and a client outside the
  platform connects to the public address with TLS and the authority of the certificate.
- The user shows a **Connection configuration**: the Secret a client connects with.

## Behavior and limits

- The storage and the data identifier of a cluster are immutable.
- A cluster on a local storage has one broker; not kept across restarts, it loses its messages when that broker restarts, and has no sign-in nor users.
- A local storage is deleted with its cluster.
- A cluster with SCRAM starts a temporary broker without authentication while it creates its
  administrator: a NetworkPolicy keeps it to the namespace of the operator, which needs a CNI that
  enforces NetworkPolicies.
- Deleting a cluster that still has users or topics is refused, unless its deletion policy says
  otherwise.
- Access from outside needs S3 or PostgreSQL: a local storage has one broker. Brokers of their own,
  `<cluster>-external`, announce the public address; the gateway passes the connections through by
  the name the client asks for (SNI), and the brokers terminate TLS. A gateway published by Traefik
  takes them on port 443.
- Under a wildcard domain, the public name needs a DNS record of its own.

## See also

- [CMS Cluster Reference](/messaging/clusters)
- [CMS User Reference](/messaging/users)
- [CMS Topic Reference](/messaging/topics)
