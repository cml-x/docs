---
title: Query Metrics
sidebar_position: 2
---

See how much traffic a service takes, how fast it answers and how often it fails, over time.

## How it works

A metric query selects series by name and labels, then aggregates them over time. Selecting by `service_name` isolates one integration; grouping by `routeid` shows which route is responsible.

:::info[Rates, not raw counters]
A counter only ever grows. Wrap it in `rate(...[5m])` to see requests per second.
:::

## Prerequisites

- Something running in the environment, such as an integration or a gateway.
- The business unit and the environment selected in the console, because the views open on them.

## Procedure

{/* screenshot: monitoring-tasks-read-metrics */}

1. In **Monitoring**, go to **Metrics**.
2. Choose the period.
3. Choose what to look at, for example the requests of a gateway, the exchanges of an integration or its memory.

## Behavior and limits

- Integrations report on their routes (exchanges completed, failed, in flight, and how long they take) and on the memory and garbage collection of their JVM.
- Gateways report on connections and requests, by API.
- A page of an integration also has its own **dashboard**, for a first look without leaving Runtime Manager.

## See also

- [Getting started with Monitoring](/monitoring/getting-start)
- [Build a dashboard](/monitoring/tasks/build-a-dashboard)
- [Metrics](/monitoring/metrics)
