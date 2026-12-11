---
title: Elasticsearch Log Destination Reference
sidebar_position: 3
---

An **Elasticsearch** destination writes each log entry as a document, through the bulk API of the
cluster. The options it shares with other destinations are in
[Options Shared by Log Destinations](/infra/log-destinations/options).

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
| **Authentication** | A user and its password ([Authentication](/infra/log-destinations/options#authentication)), or an API key: **API Key Secret**, a [Logging API Key](/config-sources/templates#logging-api-key) configuration, and **API Key Field**, its key, `api_key` by default |
| **TLS** | [TLS](/infra/log-destinations/options#tls) |
| **Index** | [Index](/infra/log-destinations/options#index) |
| **Buffer** | [How Logs Are Sent](/infra/log-destinations/options#how-logs-are-sent) |

## Recommended Settings

- **Protocol** HTTPS with the **TLS** option, and an API key limited to writing the indices of the
  logs rather than the password of a user.
- **Date-Based Index Names** on, with an index lifecycle policy that deletes the oldest indices, or
  **Write Operation** Create toward a data stream.
- **Batch Size** at most the `http.max_content_length` of the cluster, 100 MB by default; 8 MB keeps
  each bulk request quick to index.

## See also

- [Options Shared by Log Destinations](/infra/log-destinations/options)
- [OpenSearch Log Destination Reference](/infra/log-destinations/opensearch)
