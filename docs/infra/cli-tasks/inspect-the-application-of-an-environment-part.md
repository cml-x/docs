---
title: Inspect the Application Behind a Part of an Environment
sidebar_position: 1
---

Every part of an environment (a service, a private link, a network policy, a destination or a
flow of the logs) lives in a KubeVela application of the platform. `rmia app` reads that
application as the detail pages of the console do. It gives its state and its components, the
Kubernetes resources it deployed, its pods and their containers, its endpoints, its revisions,
its workflow and the deployments it ran, and changes nothing.

Each command prints a table for people and takes `-o json` for scripts and agents, which then get
the answer of the platform with every field, the labels and signals included.

## Use cases

- Find out why a service of an environment is **Not ready** or **Failed**, from the step that
  failed, the container that restarts or the event Kubernetes reported.
- Check that a private link or a network policy deployed the resources it should.
- Know which revision runs, who deployed it, and what the last deployments did.
- Give an agent a reading of an environment it can act on.

## Prerequisites

- The rmia CLI installed and signed in, as [Install the rmia CLI and Sign In](/infra/tasks/install-the-rmia-cli) explains.
- The business unit chosen with `rmia set-bu`, and the environment with `rmia set-env`, or
  `--env <environment>` on each command.
- The part activated or created in the environment. `rmia env status` lists them.

## Name the part

`rmia app` takes the part as `<kind>/<name>`.

| Part | Argument |
|---|---|
| A service | `service/integration-engine`, `service/event-streams`, `service/logging`, `service/secret-service` |
| A private link | `link/<link>` |
| A network policy | `policy/<policy>` |
| A destination of the logs | `destination/<destination>`, as `rmia log destination list` names it |
| A flow of the logs | `flow/<flow>`, as `rmia log flow list` names it |
| An integration or a group of integrations | `integration/<name>`, `integration-group/<name>` |
| An object of API Manager | `api-gateway/<name>`, `api-upstream/<name>`, `api-instance/<name>`, `api-auth-gateway/<name>`, `api-group/<name>` |
| An object of RMIA Event Streams | `stream-cluster/<name>`, `stream-user/<name>`, `stream-topic/<name>` |
| An object of RMIA Agent Router | `ai-gateway/<name>`, `ai-provider/<name>`, `ai-model/<name>`, `ai-tool/<name>` |
| Any application of the environment | `app/<application>`, by its name or its alias |

An object that belongs to a group is read with the application of its group.

Each part lives in an application of the environment:

| Part | Application | Component |
|---|---|---|
| `service/integration-engine` | `<environment>-camel` | `<environment>-camel-integration-service` |
| `service/event-streams` | `<environment>-messaging` | `<environment>-camel-messaging-service` |
| `service/logging` | `<environment>-logging` | `<environment>-logging` |
| `service/secret-service` | `<environment>-secret` | `<environment>-secret-service` |
| `link/<link>` | `<environment>-link-<link>` | `<link>` |
| `policy/<policy>` | `<environment>-policy-<policy>` | `<policy>` |
| `destination/<destination>`, `flow/<flow>` | the application of the Log Exporter | `<destination>` or `<flow>` |

A part made before each had an application of its own can still sit in the application named after
the environment, or in `<environment>-network`. `rmia app` says so, and what it shows then covers
the other parts of that application too.

## Procedure

1. Read where the application stands.

   ```bash
   rmia app show service/integration-engine
   ```

   ```text
   Application prod-camel, component prod-camel-integration-service (environment prod)
     state        ● Retrying after an error
                  A step failed. The platform is trying it again.
     phase        runningWorkflow
     step         deploy (failed) image camel-k:2.6 not found
     revision     prod-camel-v3 (version 3)
     bound to     prod
     holds        1 components, 6 resources
     problem      Step "deploy" failed: image camel-k:2.6 not found
   ```

   The state has the label of the application page of the console. **problem** lines are what the
   platform reports as wrong: conditions not met, failed steps, components not ready.

2. See the components and their state.

   ```bash
   rmia app components service/integration-engine
   ```

   The component of the part is marked with `*`. Its state is read as in the list of components of
   the console, from **Healthy** to **Not deployed**. The capacities column
   lists those enabled with `rmia capacity`.

3. List what the application deployed, then read one resource as it is in the cluster.

   ```bash
   rmia app resources link/erp
   rmia app resource link/erp ConfigMap erp-handover
   ```

   The second command prints the resource in JSON, its `status` included. A resource the
   application deployed but that is no longer in the cluster is reported as such.

4. Look at the pods, then at one of them.

   ```bash
   rmia app instances service/integration-engine
   rmia app instance service/integration-engine camel-k-operator-5d8f7c9b4-x2k8l
   ```

   The second command gives each container with its state (**Running**, **Waiting:
   CrashLoopBackOff**, **Terminated: OOMKilled**), its restarts, its image and its resources, then
   the events of the pod. A part that only configures the cluster, such as a network policy, runs
   no pod.

5. Find the addresses the services answer on.

   ```bash
   rmia app endpoints service/event-streams
   ```

   **cluster only** marks an address reachable from inside the cluster alone.

6. Follow the deployments.

   ```bash
   rmia app workflow service/logging
   rmia app deployments service/logging
   rmia app deployment service/logging <deployment>
   rmia app revisions service/logging --page-size 5
   ```

   `workflow` shows the run under way or the last one, step by step, and the workflows of the
   application, among which `workflow-<environment>` deploys it as a whole. `deployments` lists the runs
   before it, and `deployment` gives one with the message of each failed step.

## For scripts and agents

Every `rmia app` command takes `-o json`. Each answer starts with where the reading comes from
(`kind`, `name`, `environment`, `application`, `component`, `sharedApplication`), then the reading
itself. States carry `label`, the text of the console, and `signal`: `green`, `orange`, `red`,
`blue` while something moves, `gray` otherwise. The fields keep the names the platform gives them.

```bash
rmia app show service/integration-engine -o json | jq '{label, signal, problems}'
rmia app instances service/integration-engine -o json | jq -r '.instances[] | select(.signal != "green") | .name'
```

The same readings are in the API of the platform, under
`/cloud/v1/environments/<environment>/apps/<kind>/<name>`, with the paths `/components`, `/resources`,
`/resources/<kind>/<name>`, `/instances`, `/instances/<pod>`, `/endpoints`, `/revisions`,
`/workflow`, `/deployments` and `/deployments/<deployment>`.

## Parts that share an application

A part made before each had an application of its own can still sit in the application named
after the environment, or in `<environment>-network`. `rmia app show` then prints *This
application holds other parts too*, and the pods, revisions and deployments it reads are those of
the whole application.

## Related pages

- [rmia CLI Command Reference](/infra/rmia-cli)
- [Private Links](/infra/private-links)
- [Network Policies](/infra/network)
