---
title: Distributed Trace Reference
sidebar_position: 5
---

**Distributed Traces** searches the traces of the environment selected and shows each one as a
timeline of spans.

Rationale: [What traces are for](/monitoring/getting-start#what-traces-are-for).

## Trace Instrumentation

Tracing comes from `camel:opentelemetry2`, part of every integration. Spans are exported over
OTLP with the resource attributes `service.name`, `service.namespace` and
`deployment.environment.name`. Nothing is declared in the routes.

## What a trace contains

A trace is a tree of spans. Each span is one piece of work with a start, a duration and a status.

| Span | Represents |
|---|---|
| Server span | The exchange started by a consumer endpoint such as `platform-http`, `kafka` or `timer` |
| Child spans | The endpoints the route sends to, such as `http`, `kafka` or `sql` |

The trace context is propagated on outgoing calls. An integration called by another, or behind
the gateway, continues the trace it receives instead of starting a new one.

## Reading a timeline

The shape of a trace usually points at the cause of a slow request.

| Pattern | Likely cause |
|---|---|
| One long child span | The system called is slow |
| A long parent whose children are short | Time spent in the route itself, on transformation, aggregation or waiting on a thread pool |
| Many short sequential children | Calls made one by one that could be batched or made in parallel |
| A span in error with no child | The failure happened before any outgoing call, during validation or marshalling |

:::tip[Start from the slowest]
Sort traces by duration and open the slowest of the period. One slow trace usually shows the
pattern behind a degraded average.
:::

## From a trace to its logs

Log entries written during an exchange carry its trace identifier. Search that identifier in
[Logs Insight](/monitoring/logs) to read what the route logged for that request.

## Related pages

- [Inspect a distributed trace](/monitoring/tasks/follow-a-trace)
