---
title: Splunk HTTP Event Collector Log Destination Reference
sidebar_position: 6
---

A **Splunk** destination sends the logs of the environment as events to an HTTP Event Collector
(HEC). The options it shares with other destinations are in
[Options Shared by Log Destinations](/infra/log-destinations/options).

## Destination Fields

| Field | What it is | Default |
|---|---|---|
| **HEC Host** | The host name or address of the collector | — |
| **HEC Port** | Its port | `8088` |
| **Protocol** | HTTPS or HTTP | HTTPS |
| **HEC Token Secret** | The [Logging Splunk HEC Token](/config-sources/templates#logging-splunk-hec-token) configuration | — |
| **HEC Token Field** | The key of that configuration which holds the token | `hec_token` |
| **Flush Interval** | How often waiting logs are sent | 2 minutes in the form |

## Options

| Option | See |
|---|---|
| **TLS** | [TLS](/infra/log-destinations/options#tls), with **Skip SSL Verification** and **SSL Ciphers** |
| **Routing** | Below |
| **Buffer** | [How Logs Are Sent](/infra/log-destinations/options#how-logs-are-sent) |

| Field of **Routing** | What it is | Default |
|---|---|---|
| **Index** | The index the events go to | The default index of the token |
| **Source** | Where the events come from | — |
| **Sourcetype** | The source type of the events, such as `_json` | — |

## Recommended Settings

- **Protocol** HTTPS, with **Skip SSL Verification** off.
- A token whose allowed indices are those of the logs, and **Index** among them: an index the token
  does not allow refuses every event.
- **Sourcetype** `_json` for logs written as JSON, so that Splunk reads their fields.
- **Batch Size** at most the `max_content_length` of the collector's `limits.conf`.

## See also

- [Options Shared by Log Destinations](/infra/log-destinations/options)
