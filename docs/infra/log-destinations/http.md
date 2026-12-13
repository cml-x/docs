---
title: HTTP Log Destination Reference
sidebar_position: 8
---

An **HTTP endpoint** destination sends the logs of the environment in requests to any address that
receives them. The options it shares with other destinations are in
[Options Shared by Log Destinations](/infra/log-destinations/options).

## Destination Fields

| Field | What it is | Default |
|---|---|---|
| **Endpoint** | The full address that receives the requests, such as `https://ingest.example.com/logs` | — |
| **Flush Interval** | How often waiting logs are sent | 10 seconds |

## Options

| Option | See |
|---|---|
| **Authentication** | Basic authentication, with **Credentials Secret**, **Username Key** and **Password Key** ([Authentication](/infra/log-destinations/options#authentication)) |
| **TLS** | [TLS](/infra/log-destinations/options#tls), with **Verify Mode**, **TLS Version**, **Private Key Passphrase Secret** and **Cipher Suites** |
| **Headers** | Below |
| **Settings** | Below |
| **Buffer** | [How Logs Are Sent](/infra/log-destinations/options#how-logs-are-sent) |

| Field | Option | What it is | Default |
|---|---|---|---|
| **Static Headers** | **Headers** | Headers sent with every request | — |
| **Dynamic Headers** | **Headers** | Headers whose value is read from the log entry, written `${field_name}` | — |
| **HTTP Method** | **Settings** | POST or PUT | POST |
| **Compression** | **Settings** | None or gzip | None |
| **Content-Type** | **Settings** | The `Content-Type` header | That of the format |
| **Connect Timeout** | **Settings** | Seconds to wait for the connection | — |
| **Read Timeout** | **Settings** | Seconds to wait for the answer | — |
| **JSON Array** | **Settings** | One JSON array of entries per request, rather than one object | Off |

## Recommended Settings

- **Endpoint** in HTTPS, with **Verify Mode** on its default, verify peer.
- No key or token in **Static Headers**, since their values are stored with the destination, in clear. A
  service that takes a key in a header and nothing else is better reached through **Authentication**
  when it accepts basic authentication.
- **JSON Array** on when the service reads a batch as one JSON document; off when it reads one entry
  per line.
- **Batch Size** at most the largest request body the service accepts.

## See also

- [Options Shared by Log Destinations](/infra/log-destinations/options)
