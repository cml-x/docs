---
title: Check, Upgrade or Remove a Registered Cluster
sidebar_position: 4
---

A cluster you register receives its **base**, the components every environment relies on. Read the
state of the base from the CLI or the console, bring it to the versions of the platform, and take
the cluster out of the platform when you no longer need it.

## Prerequisites

- The CLI installed and signed in, with the business unit of the cluster chosen:
  [Install the rmia CLI and Sign In](/infra/tasks/install-the-rmia-cli).
- A cluster registered with `rmia cluster create`:
  [Install k3s on a Server and Register It as a Runtime Plane](/infra/tasks/register-a-k3s-cluster).

The commands below use a cluster named `paris-1`. For a cluster registered for the whole
organization, add `--org <organization id>` to `cluster status` and `cluster upgrade`.

## What the base installs

| Component | Used for | Line in the console |
|---|---|---|
| Flux | Installing and updating the other components and the services of environments | **Deployments** |
| CRDs of Camel K | Integrations | **Integrations** |
| Envoy Gateway and its CRDs | Gateways and API policies | **Gateways** |
| Vault Secrets Operator | Copying the configurations into the namespaces of the targets | **Configurations** |
| Logging operator and its CRDs | The [Log Exporter](/infra/log-exporter) | **Logs** |

Registering the cluster also gives the platform its public keys. The cluster then proves its
identity when it reads the configurations of its environments, and no password is copied to it.
The console shows this as **Access to the configurations**.

An OpenTelemetry collector, which sends the metrics and traces of the integrations, is added when
the first environment of the cluster is opened.

## Read the state of a cluster

```sh
rmia cluster status paris-1
```

In the console, open **Targets** and select the cluster. The **Preparation** part of its page gives
the same state, also shown on the page of each of its targets. It is not shown for a managed runtime plane, which the
platform prepares itself.

| CLI | Console | Meaning |
|---|---|---|
| `ready` | **Ready** | The cluster can run environments |
| `installing` | **Installing** | The installation is under way |
| `waiting` | **Waiting** | A component waits for another one to be ready |
| `none` | **Not prepared** | The cluster was registered before the platform installed a base, or its keys are missing |
| `failed` | **Failed** | The installation stopped; the reason is shown with the state |

## Install or upgrade the base

```sh
rmia cluster upgrade paris-1
```

Run it when the state is `none` or `failed`, after an upgrade of the platform, and when the
cluster changed its keys, as a reinstalled k3s does. Components already at the right version are
left as they are, and other clusters are not touched. The command returns at once: follow the
installation with `rmia cluster status paris-1`.

## Remove a cluster

The platform refuses to delete a cluster that still holds targets, a target used by an
environment, and an environment that still has services, private links or network policies. Start
from the integrations and work up to the cluster.

1. For each environment of the cluster, undeploy and delete its integrations.

   ```sh
   rmia set-env <environment>
   rmia integration recycle <name> --yes
   rmia integration delete <name> --yes
   ```

2. Delete its private links, its network policies, then its services. `rmia service list` gives
   the key of each service.

   ```sh
   rmia link delete <name> --yes
   rmia policy delete <name> --yes
   rmia service delete <service> --yes
   ```

3. Delete the environment and its target.

   ```sh
   rmia env delete <environment> --yes
   rmia target delete <target> --yes
   ```

4. Delete the cluster.

   ```sh
   rmia cluster delete paris-1 --yes
   ```

   The platform forgets the kubeconfig and the public keys of the cluster, which can no longer
   read any configuration.

5. Clean the server.

:::warning
Deleting a target or a cluster removes nothing from the servers. The namespaces of the targets
stay there, with the last copy of the configurations of their environments, passwords included.
:::

On a server that only served the platform, uninstall k3s, which erases the cluster and its data:

```sh
ssh ubuntu@198.51.100.7 sudo /usr/local/bin/k3s-uninstall.sh
```

On a cluster you keep for something else, delete the namespace of each target instead. Note
those names before step 3: `rmia target list` shows them in the column `NAMESPACE`.

```sh
kubectl delete namespace <namespace of the target>
```

Then change the passwords held in those configurations if the server leaves your control.

## Behavior and limits

- A server cleaned this way can be registered again, under the same name if you wish. For about
  the first half minute, `cluster status` may still show the components of the former cluster as
  `ready`; wait for the line `Base of paris-1: ready`.
- `rmia cluster delete` does not reach the server, so it also works when the server is gone.

## Related pages

- [Install k3s on a Server and Register It as a Runtime Plane](/infra/tasks/register-a-k3s-cluster)
- [Runtime Planes and BYOC](/infra/runtime-planes)
- [Target Reference](/infra/targets)
- [rmia CLI Command Reference](/infra/rmia-cli)
