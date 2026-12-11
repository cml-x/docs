---
title: Datadog Log Destination Reference
sidebar_position: 7
---

A **Datadog** destination sends the logs of the environment to the log intake of a Datadog site. The
options it shares with other destinations are in
[Options Shared by Log Destinations](/infra/log-destinations/options).

## Destination Fields

| Field | What it is | Default |
|---|---|---|
| **API Key Secret** | The [Logging API Key](/config-sources/templates#logging-api-key) configuration that holds the API key | — |
| **API Key Field** | The key of that configuration which holds the API key | `api_key` |
| **Intake Host** | The intake of the Datadog site, such as `http-intake.logs.datadoghq.eu` for the EU site | `http-intake.logs.datadoghq.com` |
| **Flush Interval** | How often waiting logs are sent | 2 minutes in the form |

The intake host must be that of the site of the account: an API key of one site is refused by the
others.

## Options

| Option | See |
|---|---|
| **Tagging** | Below |
| **Settings** | Below |
| **Buffer** | [How Logs Are Sent](/infra/log-destinations/options#how-logs-are-sent) |

| Field of **Tagging** | What it is |
|---|---|
| **Service** | The service name, which links logs to the traces and metrics of the same service |
| **Source** | The integration that reads the logs, such as `java` or `nginx` |
| **Source Category** | A further class of the source, such as `web` |
| **Hostname** | The host name the logs show |
| **Tags** | Tags on every log, as `key:value` pairs separated by commas, such as `env:prod,team:backend` |

| Field of **Settings** | What it is | Default |
|---|---|---|
| **Use HTTPS** | An encrypted connection | On |
| **HTTP Forwarding** | Logs sent over HTTP rather than TCP | On |
| **JSON Format** | Logs sent as JSON | On |
| **Compression** | Requests compressed with gzip | On |
| **Compression Level** | From 1, fastest, to 9, smallest | `6` |

## Recommended Settings

- **Service** and **Tags** `env:<environment>` on every destination, so that logs, traces and metrics
  of one service meet in Datadog.
- **Source** set to the language or server of the applications, which lets Datadog choose its parsing
  pipeline.
- **Batch Size** at most 5 MB, the largest uncompressed request the log intake accepts.

## See also

- [Options Shared by Log Destinations](/infra/log-destinations/options)
