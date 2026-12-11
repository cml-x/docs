---
title: Options Shared by Log Destinations
sidebar_position: 1
---

The fields and options that several [log destinations](/infra/log-exporter#log-destinations) have
in common: how logs are grouped and sent, the TLS of the connection, the credentials, and the index
of a search engine. The page of each destination gives what is its own.

## How Logs Are Sent

The aggregator of the exporter keeps the logs of a destination in a buffer, cut into batches, and
sends a batch when it is full or when its interval has passed, whichever comes first. A batch that
fails is sent again, after a longer wait each time, and stays in the buffer until then: logs are
delayed, not dropped, while the destination is unreachable. With **Temporary** buffer storage
([exporter configuration](/infra/log-exporter#exporter-configuration)), what waits is lost if the
exporter restarts.

A batch the destination refuses for its size is sent again and refused again: it holds back every
log behind it. Keep **Batch Size** under the largest request the destination accepts.

| Field | Where | What it sets | Default |
|---|---|---|---|
| **Flush Interval** | Every destination | How often waiting logs are sent | 2 minutes in the form |
| **Flush Every** | **Buffer** option | The same interval, set from the option | 10 seconds |
| **Batch Size** | **Buffer** option | The most logs sent in one request, from 10 KB to 100 MB | 8 MB |

The **Buffer** option is offered on Datadog, Elasticsearch, OpenSearch, Loki, Splunk, HTTP and Kafka.

:::warning[Flush Every and Flush Interval hold the same value]
Both set the same interval. When they differ, the deployment of the destination is refused with
`conflicting values`. Give **Flush Every** the value of **Flush Interval**.
:::

| Goal | Flush Interval | Batch Size |
|---|---|---|
| Logs seen within seconds | `10s` | 1 MB |
| Many logs, fewer requests | `30s` to `1m` | 8 MB, or the largest request the destination accepts |
| A destination that limits its requests | As above | Under that limit |

A shorter interval shows logs sooner and makes more requests. A larger batch makes fewer requests
and holds more memory in the aggregator while it fills: raise the
[aggregator's resources](/infra/log-exporter#resource-settings) with it.

## TLS

The **TLS** option encrypts the connection and says how the certificate of the destination is
checked. It is offered on Elasticsearch, OpenSearch, Loki, Splunk, HTTP and Kafka.

| Field | What it is | Default | For |
|---|---|---|---|
| **Certificate authority** or **CA Secret** | The configuration that holds the authority which signed the destination's certificate | — | All |
| **CA Key** | The key of that configuration which holds the authority | `ca.crt` | All |
| **Client certificate** or **Client Certificate Secret** | A certificate the exporter presents, for a destination that asks for one | — | All |
| **Verify Certificate**, **Verify Mode**, **Skip Verification** | Whether the certificate of the destination is checked | Checked | Elasticsearch, OpenSearch, HTTP, Loki, Splunk |
| **TLS Version** | The version of TLS used | TLS 1.2 recommended | Elasticsearch, OpenSearch, HTTP |
| **Cipher Suites** or **SSL Ciphers** | The ciphers allowed | Those of the exporter | HTTP, Splunk |
| **Use System CAs** | Also trust the public authorities | Off | Kafka |
| **Private Key Passphrase Secret** | The passphrase of the client key | — | HTTP |

The authority is a [TLS Certificate](/config-sources/templates#tls-certificate) or Issued Certificate
configuration, made available to the environment. A destination whose certificate is signed by a
public authority needs no authority of its own; keep the check on.

## Authentication

The **Authentication** option gives the credentials the destination asks for. They are always a
configuration of Secret Manager, chosen by its name, never typed. It is offered on Elasticsearch,
OpenSearch, Loki, HTTP and Kafka.

| Field | What it is | Default | For |
|---|---|---|---|
| **Credentials Secret** or **Password Secret** | The [Username and Password](/config-sources/templates#username-and-password) configuration | — | All |
| **Username Key** | The key of the configuration that holds the user name | `username` | HTTP, Loki, Kafka |
| **Password Key** | The key of the configuration that holds the password | `password` | All |
| **Username** | The user name, typed | — | Elasticsearch, OpenSearch |

Datadog and Splunk take their key or token among the fields of the destination itself. The page of
each destination gives the fields of its own sign-in.

## Index

The **Index** option of Elasticsearch and OpenSearch says where documents are written.

| Field | What it is | Default |
|---|---|---|
| **Index Name** | One index for every log | — |
| **Date-Based Index Names** | One index a day, named from a prefix and the date | Off |
| **Index Prefix** | The start of the name of a date-based index | `logstash` |
| **Date Format** | The date in the name of a date-based index | `%Y.%m.%d` |
| **Write Operation** | Index (replace a document of the same id), Create (new documents only), Update, Upsert | Index |
| **Document ID Field** | The field whose value is the id of the document | — |
| **Ingest Pipeline** | A pipeline of the engine that processes each document | — |

Date-based names let old logs go by deleting whole indices, which costs the engine far less than
deleting documents. A data stream takes **Create** only.

## See also

- [Log Exporter Reference](/infra/log-exporter)
- [Templates for log destinations](/config-sources/templates#for-log-destinations)
