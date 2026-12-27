---
title: Metrics Reference
sidebar_position: 4
---

**Metrics** queries the metric streams of the environment with PromQL. Every series carries
`service_name`, the integration, the gateway or the messaging broker, and `service_namespace`,
the environment.

Rationale: [What metrics are for](/monitoring/getting-start#what-metrics-are-for).

## Camel metrics

These series describe what the routes do, namely how many exchanges, how many at once, how long. They are the first place to look when a flow is slow or stalled.

| Metric | Type | Useful labels |
|---|---|---|
| `camel_routes_running` | Gauge | `camelcontext` |
| `camel_exchanges_total` | Counter | `routeid` |
| `camel_exchanges_inflight` | Gauge | `routeid` |
| `camel_route_policy_sum`, `camel_route_policy_count` | Timer (milliseconds and count) | `routeid` |

```promql title="Exchange rate per route"
sum(rate(camel_exchanges_total{service_name="orders-api"}[5m])) by (routeid)
```

```promql title="Mean processing time per route, in milliseconds"
sum(rate(camel_route_policy_sum{service_name="orders-api"}[5m])) by (routeid)
 / sum(rate(camel_route_policy_count{service_name="orders-api"}[5m])) by (routeid)
```

## JVM and process metrics

These series describe the health of the process that runs the routes. Look here when an integration restarts, slows down over time, or reaches its memory limit.

| Metric | Type | Useful labels |
|---|---|---|
| `jvm_memory_used` | Gauge, bytes | `area` (`heap`, `nonheap`), `id` |
| `jvm_threads_live` | Gauge | — |
| `jvm_gc_pause_sum`, `jvm_gc_pause_count` | Timer | `gc` |
| `process_cpu_usage` | Gauge, 0 to 1 | — |

```promql title="Mean GC pause, in milliseconds"
sum(rate(jvm_gc_pause_sum{service_name="orders-api"}[5m])) by (gc)
 / sum(rate(jvm_gc_pause_count{service_name="orders-api"}[5m])) by (gc)
```

## Gateway metrics (Envoy)

These series describe traffic as the gateway sees it, meaning what callers sent and what they received. They exist even when the backend is down.

| Metric | Meaning | Useful labels |
|---|---|---|
| `http_downstream_rq_total` | Requests received | `envoy_http_conn_manager_prefix` |
| `listener_http_downstream_rq_xx` | Responses by code class | `envoy_response_code_class` |
| `http_downstream_rq_time_sum`, `http_downstream_rq_time_count` | Request duration | `envoy_http_conn_manager_prefix` |
| `http_downstream_cx_active` | Active HTTP connections | `envoy_http_conn_manager_prefix` |
| `listener_downstream_cx_active`, `listener_downstream_cx_total` | Connections per listener | `envoy_listener_address` |
| `cluster_upstream_cx_active` | Connections to backends | `envoy_cluster_name` |
| `listener_ssl_handshake` | TLS handshakes | `envoy_listener_address` |

```promql title="Share of 5xx responses"
sum(rate(listener_http_downstream_rq_xx{envoy_response_code_class="5"}[5m]))
 / sum(rate(listener_http_downstream_rq_xx[5m]))
```

## Messaging broker metrics

A broker of RMIA Event Streams reports what its servers receive and answer, the messages
of each topic, and how long its storage takes. The **Dashboard** tab of the cluster charts twelve of
them, every five minutes averaged, in three groups:

| Group | Chart | What it shows |
|---|---|---|
| Traffic | Write Requests Rate | Kafka produce requests per second |
| Traffic | Read Requests Rate | Kafka fetch requests per second |
| Traffic | Data Received per Second | Bytes clients send to the cluster |
| Traffic | Data Sent per Second | Bytes the cluster sends to clients |
| Messages | Messages Written per Second | Messages stored per second, one series per topic |
| Messages | Messages Read per Second | Messages sent to consumers per second, one series per topic |
| Messages | Data Written per Second | Bytes of the record batches stored, per topic |
| Messages | Data Read per Second | Bytes of the record batches sent to consumers, per topic |
| Performance | Request Duration (avg) | Time to answer a request, in milliseconds; a fetch waits up to its own wait time when there is nothing to read |
| Performance | Request Size (avg) | Size of a request, in bytes |
| Performance | Storage Write Duration (avg) | Time to store the messages of a produce request, in milliseconds |
| Performance | Storage Query Duration (avg) | Time of a query to the storage of the cluster, in milliseconds |

The series carry the name of the broker in `service_name`. The Kafka request is in the label
`api_key`, which is `0` for produce and `1` for fetch.

The request rates count requests, not messages. A producer batches its records, so a single
produce request may carry any number of them across several topics, and a consumer keeps sending
fetch requests while there is nothing to read.

The **Messages** group counts the records themselves, with the topic in the label `topic`. A
record counts as written once the storage accepts its batch, and as read once a fetch answer sends
it. The bytes are those of the record batches, so they are compressed when the producer compresses. A record
read by two consumer groups counts twice in the reads, and since a fetch sends whole batches, a
batch that starts before the offset asked for counts its earlier records too.

The **Overview** tab of a topic charts the same four metrics for that topic alone, in its
**Metrics** block, with its own time range.

## AI gateway metrics

A gateway of RMIA Agent Router counts the tokens read and written by each model, and times the
requests to models and to MCP servers. The gateway is in the label `service_name`, the model in
`gen_ai_original_model` and the provider that answered in `gen_ai_backend`.

| Metric | What it measures |
|---|---|
| `gen_ai_client_token_usage_sum` | Tokens consumed, `input` or `output` in `gen_ai_token_type` |
| `gen_ai_server_request_duration_sum`, `_count` | Time to answer the requests to models, in seconds, and their number |
| `mcp_method_count` | Calls to tool servers, with their `status` |

The whole list is in [AI Gateway Metrics and Access Log](/agent-router/metrics).

## Chart controls on a dashboard

Every chart of a **Dashboard** tab, and of the metrics panel, has two buttons beside its title.
**i** explains what the chart shows. The table button lists, under the chart, the samples it is
drawn from, with one row per time, newest first, and one column per series.

## An empty chart

A chart with nothing to show keeps its size and reads **No data**, with a button that asks again
for that chart alone, over the same period as the others.

It stays empty when the stream of its first metric does not exist yet, because the integration or the
cluster has not emitted that meter. `camel_route_policy_*` appears after the first exchange,
`jvm_gc_pause_*` after the first collection.

## Related pages

- [Query metrics](/monitoring/tasks/read-metrics)
- [Create an alert rule](/monitoring/tasks/create-an-alert)
