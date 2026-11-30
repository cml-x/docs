---
title: CMS User Reference
sidebar_position: 4
---

A **user** is a SCRAM account of a [cluster](/messaging/clusters). It is deployed as a `User`
resource of `cms.camelx.io/v1alpha1`, and listed on the **Users** tab of its cluster.

A user is only useful on a cluster where **Clients sign in** is on.

{/* screenshot: cms-cluster-users */}

## User Settings

| Field | What it is | Default |
|---|---|---|
| **Name** | The name of the `User` resource | — |
| **Username** | The name the client signs in with. Immutable. | The name of the user |
| **Password** | A [Kafka SASL Credentials](/config-sources/templates#kafka-sasl-credentials) configuration holding the password. Without it, the operator generates one. | Generated |
| **Change the password every** | How often a generated password is replaced, such as `720h` | Never |
| **Sign-in methods** | `SCRAM-SHA-256`, `SCRAM-SHA-512` | Those of the cluster |
| **On deletion** | `Delete` removes the account from the cluster; `Retain` keeps it | `Delete` |

The cluster is not a field: a user is created from the page of its cluster, and carries its name in
the label `cms.camelx.io/cluster`.

## Connection Secret

Once deployed, a user has two Secrets in the namespace of its environment, shown on its page:

| | Holds |
|---|---|
| **Connection configuration** | What a Kafka client is configured with: `bootstrap.servers`, `security.protocol`, `sasl.mechanism` and `sasl.jaas.config` |
| **Password configuration** | The user name and the password, under the keys `username` and `password` |

## Status

Conditions say whether the account exists in the cluster. A user whose cluster is not ready, or has
no SCRAM, reports it there.

:::warning[Deleting the namespace of an environment]
A user with **On deletion** set to `Delete` is removed from its cluster by the operator of the
environment. That operator must still run when the user is deleted.
:::

## See also

- [CMS Cluster Reference](/messaging/clusters)
- [Create a Kafka Cluster](/messaging/create-cluster)
