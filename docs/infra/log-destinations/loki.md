---
title: Grafana Loki Log Destination Reference
sidebar_position: 5
---

A **Grafana Loki** destination pushes the logs of the environment as streams, each stream named by
its labels. The options it shares with other destinations are in
[Options Shared by Log Destinations](/infra/log-destinations/options).

## Destination Fields

| Field | What it is | Default |
|---|---|---|
| **Loki URL** | The address of the Loki instance, such as `http://loki.monitoring:3100` | `https://logs-us-west1.grafana.net` |
| **Flush Interval** | How often waiting logs are sent | 10 seconds |

Change **Loki URL**, because its default is one region of Grafana Cloud, which may not be yours.

## Options

| Option | See |
|---|---|
| **Authentication** | **Credentials Secret**, **Username Key**, **Password Key** ([Authentication](/infra/log-destinations/options#authentication)); on Grafana Cloud, the instance ID and an access token |
| **TLS** | [TLS](/infra/log-destinations/options#tls) |
| **Labels** | Below |
| **Buffer** | [How Logs Are Sent](/infra/log-destinations/options#how-logs-are-sent) |

| Field of **Labels** | What it is | Default |
|---|---|---|
| **Tenant ID** | The tenant of a multi-tenant Loki | — |
| **Stream Labels** | Labels whose values are read from each log entry | — |
| **Extra Labels** | Labels with a fixed value, added to every stream | — |
| **Line Format** | A log line as JSON or as `key=value` pairs | JSON |
| **Promote Pod Labels** | Every label of the pod becomes a label of the stream | Off |
| **Prometheus-Style Labels** | The metadata of the pod written as Prometheus labels | Off |

## Recommended Settings

- **Few labels, each with few values**, such as the environment, the application and the namespace. Every
  combination of values is a stream of its own, and Loki indexes streams, not lines. A request id or
  a user id belongs in the line, where a query filters it.
- **Promote Pod Labels** off unless the pod labels are few and stable, because one label that changes with
  each deployment multiplies the streams.
- **Batch Size** under the ingestion burst of the tenant, `ingestion_burst_size_mb`, 6 MB by default
  on a self-managed Loki. A larger push is refused.

## See also

- [Options Shared by Log Destinations](/infra/log-destinations/options)
