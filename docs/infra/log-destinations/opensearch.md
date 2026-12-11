---
title: OpenSearch Log Destination Reference
sidebar_position: 4
---

An **OpenSearch** destination writes each log entry as a document, through the bulk API of the
cluster, self-managed or Amazon OpenSearch Service. The options it shares with other destinations
are in [Options Shared by Log Destinations](/infra/log-destinations/options).

## Destination Fields

| Field | What it is | Default |
|---|---|---|
| **Host** | The host name or address of the cluster | — |
| **Port** | Its HTTP port | `9200` |
| **Protocol** | HTTP or HTTPS | HTTP |
| **Flush Interval** | How often waiting logs are sent | 2 minutes in the form |

## Options

| Option | See |
|---|---|
| **Authentication** | **Username**, **Password Secret** and **Password Key** ([Authentication](/infra/log-destinations/options#authentication)) |
| **AWS** | For Amazon OpenSearch Service, in place of **Authentication**: below |
| **TLS** | [TLS](/infra/log-destinations/options#tls) |
| **Index** | [Index](/infra/log-destinations/options#index) |
| **Buffer** | [How Logs Are Sent](/infra/log-destinations/options#how-logs-are-sent) |

The **AWS** option signs every request with AWS credentials:

| Field | What it is | Default |
|---|---|---|
| **Domain URL** | The endpoint of the domain | — |
| **AWS Region** | The region of the domain | — |
| **Access Key ID Secret**, **Access Key ID Field** | The configuration and the key that hold the access key ID | `AWS_ACCESS_KEY_ID` |
| **Secret Access Key Secret**, **Secret Access Key Field** | The configuration and the key that hold the secret access key | `AWS_SECRET_ACCESS_KEY` |
| **Assume Role ARN Secret**, **Role ARN Field** | A role to take on, in place of the access keys | `role_arn` |

## Recommended Settings

- **Protocol** HTTPS with the **TLS** option.
- On Amazon OpenSearch Service, a role to take on rather than access keys, which do not expire.
- **Date-Based Index Names** on, with an Index State Management policy that deletes the oldest
  indices.
- **Batch Size** at most the largest request the domain accepts: on Amazon OpenSearch Service, it
  depends on the instance type, 10 MB on the smallest.

## See also

- [Options Shared by Log Destinations](/infra/log-destinations/options)
- [Elasticsearch Log Destination Reference](/infra/log-destinations/elasticsearch)
