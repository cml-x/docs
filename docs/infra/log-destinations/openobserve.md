---
title: OpenObserve Log Destination Reference
sidebar_position: 9
---

An **OpenObserve** destination sends the logs of the environment to a stream of an OpenObserve
instance, through its JSON ingest API. The way it sends logs is described in
[How Logs Are Sent](/infra/log-destinations/options#how-logs-are-sent).

## Destination Fields

| Field | What it is | Default |
|---|---|---|
| **Endpoint** | The ingest address of the stream, `https://<host>/api/<organization>/<stream>/_json` | — |
| **Flush Interval** | How often waiting logs are sent | 2 minutes in the form |
| **Compression** | None or gzip for the request body | None |
| **Content Type** | The `Content-Type` header | That of the format |
| **Open Timeout** | Seconds to wait for the connection | — |
| **Read Timeout** | Seconds to wait for the answer | — |

The destination has no options: no **Buffer** option, so its batches keep the default size, 8 MB.

## Recommended Settings

- **Endpoint** in HTTPS, with the organization and the stream the logs belong to: OpenObserve creates
  a stream on its first write.
- **Compression** gzip: logs compress well, and the instance reads gzip bodies.

## See also

- [Options Shared by Log Destinations](/infra/log-destinations/options)
