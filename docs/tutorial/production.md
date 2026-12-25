---
title: 11. Prepare for Production
sidebar_position: 12
---

The example works. Before it takes real traffic, settle the points below. Each is a decision more
than a task, since the right answer depends on your context.

## Source and versioning

Production must be reproducible, which means you should be able to say exactly what runs and to rebuild it.

| Question | Recommendation |
|---|---|
| Where is the route? | In a repository, not inline ([step 7](/tutorial/from-git)) |
| What is deployed in production? | A **release**, never a branch |
| Is the same thing tested and released? | Yes when the same release is deployed to each environment in turn |

## Configuration and secrets

- Nothing sensitive in the route or in a variable written in clear. Use **Secure Properties**, or
  a variable that reads a stored configuration.
- One configuration per environment where values differ (addresses, credentials, limits) and
  the same names in each.
- Certificates and keys are stored configurations too, so they are replaced without touching the
  integration.

## Replicas, resources and disruption budget

Development defaults are sized for one person testing. Production needs room for load and for the loss of an instance.

| Setting | Development | Production |
|---|---|---|
| **Replicas** | 1 | 2 or more |
| **Memory Limit** | The default | Measured under load, with margin |
| **Keep instances up during maintenance** | Off | On for routes written in the console; off for an integration built from a project ([limits](/runtime/settings/scaling#behavior-and-limits)) |

On the gateway, **Autoscaling** adds instances when traffic rises; keep at least two.

## Gateway and API policies

A public API needs more than a route. Decide who may call it and what happens under load.

| Question | Recommendation |
|---|---|
| Is it served over HTTPS only? | Publish on an HTTPS access point; do not keep an HTTP one for the same API |
| Who can call it? | Tokens, with the audience check on ([step 9](/tutorial/secure)) |
| What if a client goes wild? | A **rate limit** |
| What if the integration is slow? | A **timeout**, shorter than the caller's own |
| What if it fails briefly? | A **retry**, only for calls that can safely be repeated |

:::warning[Retries and writes]
A retry sends the same request again. That is safe for a read, and can create a duplicate for a
write unless the integration recognises a request it has already handled.
:::

## Environment services

- [RMIA Integration Engine](/infra/integration-engine) in the production environment
  points at a registry and Maven settings of its own.
- Its [Log Exporter](/infra/log-exporter) uses **persistent** buffer storage, so that no log is
  lost when it restarts, and sends logs to where your teams read them.
- Its [network rules](/infra/network) say what the environment may call. Systems in your
  datacenter are reached through a [private link](/infra/private-links).

## RBAC Roles

Calling the API and managing it are separate.

| Role | Typical permissions |
|---|---|
| Developer | Create and manage integrations, in development only |
| Release manager | Apply changes on integrations and APIs, in production |
| Security | Manage policies, auth gateways and lists of clients |

Permissions can be restricted to some environments. See
[RBAC principles](/access/rbac-principles).

## Dashboards, alerts and logs

- A dashboard for the API, with requests, errors and response time.
- An alert when errors or response time rise.
- Traces kept long enough to investigate an incident.

See [RMIA Observe](/monitoring/getting-start).

:::warning[Test the rollback before you need it]
Deploy a new release to a non-production environment, then roll back, at least once. Until a
rollback has been tried, nothing shows that it works.
:::

## Production Checklist

- [ ] The integration is built from a release.
- [ ] No secret in the source or in clear variables.
- [ ] Two instances or more, and a disruption budget.
- [ ] Memory limit measured under load.
- [ ] HTTPS only, with a certificate that is renewed before it expires.
- [ ] Tokens, audience check on, one client per calling application.
- [ ] Rate limit and timeout on the API.
- [ ] Logs exported, alerts in place.
- [ ] Production permissions restricted to those who need them.

## Related pages

| You want to | Read |
|---|---|
| Every setting of an integration | [Integrations](/runtime/integrations) |
| Every policy rule | [Policies](/api-manager/policies) |
| Every kind of stored configuration | [Templates](/config-sources/templates) |
| Reach a system in a private network | [Private Links](/infra/private-links) |
| Understand permissions | [RBAC principles](/access/rbac-principles) |
