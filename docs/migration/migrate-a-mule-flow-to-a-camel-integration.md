---
title: Migrate a Mule Flow to a Camel Integration
description: Move a Mule flow to an Apache Camel integration on RMIA Platform, from the inventory to the switch of its callers, with the counterpart of each building block.
sidebar_position: 1
---

Move one Mule flow, with its transformations, its API policies and its properties, to an Apache Camel
integration that runs on RMIA Platform. There is no automatic converter. The routes and the DataWeave
scripts are rewritten, and the samples of the old flow serve as tests of the new one.

## Use cases

- Move a first flow end to end, to measure what the rest of the estate will cost.
- Replace several APIs that served one need with a single integration.
- Bring an API and its policies behind a gateway of the platform.

## Prerequisites

- A business unit, and an [environment](/infra/environments) whose
  [RMIA Integration Engine](/infra/integration-engine) is activated.
- The sources of the Mule application: flows, DataWeave scripts, property files, API specification.
- For each transformation, samples of its input and of the output the old flow gives.
- Network access from the environment to the systems the flow calls. See
  [private links](/infra/private-links) for systems outside the cluster.

## Counterparts of the Mule building blocks

| In MuleSoft | On RMIA Platform | What the move takes |
|---|---|---|
| Mule flow | A Camel [integration](/runtime/integrations) and its routes | A source, steps and destinations, written again in the YAML, Java or XML DSL |
| Connector | A Camel [component](/projects/use-a-component) | Check the Apache Camel catalog for each system the flow uses |
| DataWeave script | JSONata, XSLT or a Camel expression language | Rewritten by hand, the largest part of the work |
| API policy | A gateway [policy](/api-manager/policies) | Set again: authentication, rate limit, CORS and IP rules have counterparts |
| Properties and secure properties | Configurations of [Secret Manager](/config-sources/getting-start) | Kept outside the source and distributed to each environment |
| Environment | [Environment](/infra/environments) | On a managed cluster or on your own |
| Business group | [Business unit](/access/organization-and-business-units) | The boundary of access and of resources |

## Procedure

1. **List the flow and its neighbors.** Record its sources, its destinations and the volume it
   carries. If it only passes data between two others, plan it as part of the integration that uses
   it. [API-led Layers and Their Counterparts in the RMIA Model](/migration/api-led-layers-and-rmia-roles)
   says which role each API of the estate takes.

2. **Create the project.** [Create a repository](/projects/tasks/create-a-repository), or start
   [from a template](/projects/tasks/create-from-a-template) when one is close to the flow:

   | The Mule flow | Template to start from |
   |---|---|
   | Proxies an HTTPS backend | [REST API over an HTTPS Backend](/projects/templates/rest-to-https) |
   | Fronts a SOAP service | [REST Facade over a Legacy SOAP Service](/projects/templates/soap-to-rest-facade) |
   | Polls a source on a schedule | [Scheduled HTTPS Poll to Kafka](/projects/templates/timer-http-to-kafka) |
   | Moves files | [SFTP to SFTP File Transfer](/projects/templates/sftp-to-sftp) |
   | Loads files in a database | [CSV Files to PostgreSQL](/projects/templates/csv-to-database) |
   | Calls several APIs and merges their answers | [Supplier Price Aggregator API](/projects/templates/price-aggregator-api) |

3. **Write the routes.** Keep one route per file, and put the error handling in a route
   configuration, as [Repository Template Model](/projects/create-template) explains.

4. **Rewrite the transformations.** Take the DataWeave scripts one at a time and run each new mapping
   on the samples of the old one until the outputs match.

5. **Store the properties and the credentials.** Create them in Secret Manager, make them available to
   the environment, and read them in the routes through
   [placeholders](/runtime/settings/configuration).

6. **Deploy the integration.** [Create it](/guides/create-an-integration) from the repository, then
   [deploy it](/guides/deploy-an-integration) in a development environment.

7. **Publish it and set its policies.** [Expose the API](/guides/expose-an-api) on a gateway, then
   add the counterpart of each policy of the old API:
   [client credentials with JWT](/auth/protect-api-with-jwt), [rate limit](/api-manager/policy-tasks/rate-limit),
   [CORS](/api-manager/policy-tasks/cors), [IP rules](/api-manager/policy-tasks/ip-rules).

8. **Run both flows side by side.** Send the same requests or files to each and compare the outputs.
   Where the flow writes to a system, point the new one at a test instance of that system during the
   comparison, so that nothing is written twice.

9. **Switch the callers.** Move them to the address of the new API, watch its
   [logs, metrics and traces](/guides/monitor-an-integration), then stop the Mule application.

## Verification

- Every sample of the old flow gives the same output through the new integration.
- A call without credentials, and a call above the rate limit, are refused by the gateway.
- When a system the integration calls is stopped, the integration answers or parks the message as
  its error handling says.

## Behavior and limits

- An integration runs as its own workload, with at least one instance. A design that keeps one
  integration for each former API keeps their number of workloads too.
- RMIA Platform has no developer portal.
- What you write is standard Apache Camel, which runs on any Camel runtime.

## Related pages

- [API-led Layers and Their Counterparts in the RMIA Model](/migration/api-led-layers-and-rmia-roles)
- [Migrating from MuleSoft to Apache Camel](https://www.rmia.io/from-mulesoft), on the website
- [RMIA Platform and MuleSoft Anypoint compared](https://blog.rmia.io/camelx-vs-mulesoft), on the blog
- [RMIA Template Reference](/projects/template-catalog)

MuleSoft, Anypoint and DataWeave are trademarks of their owner. This page is not affiliated with or
endorsed by it.
