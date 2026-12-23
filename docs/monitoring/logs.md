---
title: Logs Insight Reference
sidebar_position: 3
---

**Logs Insight** searches the logs collected in the environment selected.

Rationale: [What logs are for](/monitoring/getting-start#what-logs-are-for).

## Fields of a log entry

Integrations write their console output as JSON. The log flow of the environment reads each line
and keeps the fields that describe the integration, under the same names whatever wrote the line,
be it the integration while it runs, its build, or the operator that deploys it. Of the cluster under
it, the line keeps where it was written (namespace, pod, container, node, image) under the names
the metrics and the traces carry, so that one filter reads the three; labels and annotations are
left out.

| Field | Value | Present on |
|---|---|---|
| `_timestamp` | Time the line was written, in microseconds | Every entry |
| `service_name` | Name of the integration | Every entry |
| `service_namespace` | Alias of the environment, as the metrics and the traces give it | Every entry |
| `application` | Name of the integration group | `run` |
| `environment` | Alias of the environment, in lower case | Every entry |
| `stage` | `build`, `deploy` or `run` | Every entry of an integration |
| `level` | `DEBUG`, `INFO`, `WARN` or `ERROR` | Lines that give a level |
| `message` | Text of the line | Every entry |
| `logger` | Logger that wrote the line, such as the `logName` of a `log` step, a component or Maven | Lines that give one |
| `build` | Build that produced the running image, or the build being run | `build`, `run`, end of a build |
| `step` | Task of the build: `builder` (Maven), `package`, `jib` (image) | `build` |
| `instance` | Last part of the instance name, to tell replicas apart | `run` |
| `thread` | Camel thread, such as `Camel (camel-1) thread #1 - timer://orders` | `run` |
| `trace_id`, `span_id` | Trace and span of the exchange | Lines written during a traced exchange |
| `exception` | Stack trace, as text | Errors that carry one |
| `from`, `to` | Phase before and after a change of the integration's state | `deploy` |
| `build_result`, `build_duration` | Outcome and duration of a build, in seconds | `deploy` |
| `k8s_namespace_name`, `k8s_pod_name`, `k8s_container_name` | Namespace, pod and container that wrote the line | Every entry |
| `k8s_node_name` | Node the pod runs on | Every entry |
| `container_image_name` | Image of the container, without its tag or digest | Every entry |

`stage = 'deploy'` lines come from the operator and report changes of state, the end of a build, and errors such
as a Maven dependency that cannot be resolved. They name the integration they are about in
`service_name`.

A line that is not JSON (a stack trace printed to standard output, a library with its own format)
is kept, its colour codes removed, with the text in `message` and no `level`. Log through the
Camel `log` step or a logger, not with `System.out`, to get the level and the logger. Lines with
nothing to read, such as Maven's separators, are dropped.

The other services of the environment keep the same fields without `stage`, their name in
`service_name`. The servers of a messaging cluster carry the name of their cluster, the one its
metrics carry, and **View Logs** on the cluster's page filters on it.

Logs reach the store through the log flow only. Metrics and traces go through OpenTelemetry, and
`trace_id` links an entry to its trace.

## Logging from a route

```yaml
- log:
    loggingLevel: WARN
    logName: orders
    message: "Order ${header.orderId} rejected: ${exception.message}"
```

Set the level of a logger with a runtime property:

```properties
quarkus.log.category."org.apache.camel.component.kafka".level=DEBUG
```

## Retention and export

Logs stay in the platform store. To send them to your own systems as well (Elasticsearch,
OpenSearch, Loki, Splunk, Datadog, Kafka, HTTP), see [Log Exporter](/infra/log-exporter).

## Related pages

- [Query logs](/monitoring/tasks/search-logs)
- [Runtime properties](/runtime/settings/configuration)
