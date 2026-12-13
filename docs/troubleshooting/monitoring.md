---
title: Troubleshoot Telemetry
sidebar_position: 7
---

### Views are empty

When every view shows nothing at all, the scope or the period is wrong more often than the data is missing.

| Cause | Check | Fix |
|---|---|---|
| Another environment is selected | The environment shown at the left of the console header | Select the environment the workload runs in |
| A shared link carries another scope | `org_identifier` and `stream` in the address | Open the view from the menu |
| Period too narrow | The time range | Widen it |

### One chart stays empty

The stream of its metric does not exist yet. `camel_route_policy_*` appears after the first
exchange, `jvm_gc_pause_*` after the first collection.

### Messaging cluster charts show too few messages

Clients wrote or read messages, and the **Messages** charts of the cluster show little or nothing.

| Cause | Check | Fix |
|---|---|---|
| The charts show a rate over five minutes | A burst of a few seconds shows as a short, low peak | Widen the range, or read the message counters of the cluster as they are, per broker, in [Metrics](/monitoring/metrics) |
| The topic was created and used within one minute | The first point of the topic's series already holds its first messages | Nothing to fix, since the next writes count |
| RMIA Observe stores nothing | The collector logs `No online ingester nodes` or `tcp connect error` | Report it to the platform team, because the storage of RMIA Observe is down |

The counters are kept by each broker from its start, so a broker that restarts starts them again at
zero. See [Message Metrics](/messaging/throughput#message-metrics).

### No metric for one integration

Other integrations report metrics; this one does not.

| Cause | Check | Fix |
|---|---|---|
| Wrong label value | `service_name` is the name of the integration, `service_namespace` the alias of the environment | Correct the selector |
| The integration cannot reach the collector | OTLP export errors in its logs | Egress of the [network policies](/infra/network) |

### Logs present but not split into fields

The line is not JSON. Output written with `System.out`, or by a library with its own format, is
not parsed. Log through the Camel `log` step or a logger. See [Logs Insight](/monitoring/logs).

### A trace stops at the gateway or at one integration

The trace context is not propagated by the next hop: a non-instrumented system, or a call made
with a client that does not forward the `traceparent` header.

### Alert never fires

Run the query of the rule in **Metrics** over the period. An empty result means a selector that
matches nothing. Then check that the rule has a destination.
