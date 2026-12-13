---
title: Create an Alert Rule
sidebar_position: 5
---

Be told when a figure crosses a threshold, instead of watching a dashboard.

## How it works

An alert evaluates a query on a schedule and notifies a destination when the result crosses a threshold. It replaces watching a dashboard.

:::warning[Require a duration]
Alert when the threshold is crossed for several minutes. A single slow request should wake no one, and an alert that fires too often is ignored.
:::

## Prerequisites

- Something running in the environment, such as an integration or a gateway.
- The business unit and the environment selected in the console, because the views open on them.
- An address your team reads, where the alert is sent.

## Procedure

{/* screenshot: monitoring-tasks-create-an-alert */}

1. In **Monitoring**, go to **Alerts**.
2. Create a **destination**: where alerts are sent.
3. Create a **rule**: what is watched, the threshold, for how long it must be crossed.
4. Choose the destination of the rule and save.

## Behavior and limits

- Alert on what a user feels (errors, response time) before alerting on causes.
- Require the threshold to be crossed for some minutes, because a single slow request should wake no one.
- The history of an alert shows when it fired and when it stopped.

## See also

- [Getting started with Monitoring](/monitoring/getting-start)
- [Build a dashboard](/monitoring/tasks/build-a-dashboard)
