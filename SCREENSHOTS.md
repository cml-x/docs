# Screen captures to add

The documentation is written before the screens could be captured. Every place that needs a
capture carries a marker in its page. This file lists them all: read it, capture each screen,
and replace the marker.

## The marker

In a page, a marker is one line that readers do not see:

```mdx
{/* screenshot: tutorial-create-gateway */}
```

## How to replace one

1. Open the console at the place given in **How to reach it** and reproduce what **Screen** describes.
   Use the example of the tutorial where it applies: `orders-api`, `orders.example.com`, `corp-ca`.
2. Capture the panel or the part of the page concerned, not the whole window. Light theme, browser at 100%.
3. Save it as `static/img/screens/<id>.png`.
4. In the page, replace the marker line with the image:

   ```mdx
   ![What the capture shows](/img/screens/tutorial-create-gateway.png)
   ```

5. In the table below, change **Status** from `to do` to `done`.

To find every marker still in place:

```bash
grep -rn "screenshot:" docs
```

While capturing, compare what the page says with what the screen shows — names of buttons, order
of fields — and correct the page where they differ: the pages were written from the code and the
forms of the platform, not from the screens.

## The captures (116)

### `docs/access/connected-apps.md`

| ID | After | Screen | How to reach it | Status |
|---|---|---|---|---|
| `access-connected-app-credentials` | Credentials | A service account page: Client ID and secret, Personal Access Tokens, JWT Keys | Access Manager > Service Accounts > an app | to do |

### `docs/access/create-and-manage-roles.md`

| ID | After | Screen | How to reach it | Status |
|---|---|---|---|---|
| `access-role-restrict` | Step 3 — Restrict to environments *(optional)* | The role editor, step 3: API Manager restricted to two environments | Access Manager > RBAC > create a role > step 3 | to do |

### `docs/access/tasks/add-an-identity-provider.md`

| ID | After | Screen | How to reach it | Status |
|---|---|---|---|---|
| `access-tasks-add-an-identity-provider` | Procedure | The Add Identity Provider screen, with the popular providers and the generic one | Access Manager > Identity Providers > Add Provider | to do |

### `docs/access/tasks/register-a-client-application.md`

| ID | After | Screen | How to reach it | Status |
|---|---|---|---|---|
| `access-tasks-register-a-client-application` | Procedure | The Client Applications gallery of a business unit, with one application of each type | Organization > a business unit > Client Applications | to do |

### `docs/access/tasks/create-a-connected-app.md`

| ID | After | Screen | How to reach it | Status |
|---|---|---|---|---|
| `access-tasks-create-a-connected-app` | Procedure | The Create Service Account panel, and the one-time display of its secret | Access Manager > Service Accounts > Create Service Account | to do |

### `docs/access/tasks/grant-access-on-a-project.md`

| ID | After | Screen | How to reach it | Status |
|---|---|---|---|---|
| `access-tasks-grant-access-on-a-project` | Procedure | The New Authorization panel: a user, a project, roles selected | Access Manager > RBAC > New Authorization | to do |

### `docs/access/tasks/invite-a-user.md`

| ID | After | Screen | How to reach it | Status |
|---|---|---|---|---|
| `access-tasks-invite-a-user` | Procedure | The Create User panel | Access Manager > Users > Create User | to do |

### `docs/access/tasks/lock-or-remove-a-user.md`

| ID | After | Screen | How to reach it | Status |
|---|---|---|---|---|
| `access-tasks-lock-or-remove-a-user` | Procedure | A user page with the actions to lock, deactivate and delete | Access Manager > Users > a user | to do |

### `docs/access/tasks/require-mfa.md`

| ID | After | Screen | How to reach it | Status |
|---|---|---|---|---|
| `access-tasks-require-mfa` | Procedure | The MFA Policy page, with the requirement and the methods | Access Manager > MFA Policy | to do |

### `docs/access/tasks/set-sign-in-rules.md`

| ID | After | Screen | How to reach it | Status |
|---|---|---|---|---|
| `access-tasks-set-sign-in-rules` | Procedure | The Settings page: authentication methods, password rules, lockout policy | Access Manager > Settings | to do |

### `docs/agent-router/add-a-fallback-provider.md`

| ID | After | Screen | How to reach it | Status |
|---|---|---|---|---|
| `ai-model-providers` | Procedure | The edit form of a model with two providers in order, their model names and the arrows | Agent Router > AI Gateways > a gateway > Models > a model | to do |

### `docs/agent-router/create-a-gateway.md`

| ID | After | Screen | How to reach it | Status |
|---|---|---|---|---|
| `ai-gateway-create-access` | Procedure, step 2 | The Access step of the creation, a token from an auth gateway chosen | Agent Router > AI Gateways > New AI gateway > Access | to do |
| `ai-gateway-try-it` | Verification | The overview of a gateway in service with its address and the Try it request | Agent Router > AI Gateways > a gateway | to do |

### `docs/agent-router/gateways.md`

| ID | After | Screen | How to reach it | Status |
|---|---|---|---|---|
| `ai-gateway-overview` | introduction | The overview of a gateway that runs, with its tabs | Agent Router > AI Gateways > a gateway | to do |

### `docs/agent-router/metrics.md`

| ID | After | Screen | How to reach it | Status |
|---|---|---|---|---|
| `ai-gateway-dashboard` | introduction | The Dashboard tab with Tokens by Model, Answer Time (avg) and Tool Calls | Agent Router > AI Gateways > a gateway > Dashboard | to do |

### `docs/agent-router/models.md`

| ID | After | Screen | How to reach it | Status |
|---|---|---|---|---|
| `ai-gateway-models` | introduction | The Models tab with two models, their providers in order and their status | Agent Router > AI Gateways > a gateway > Models | to do |

### `docs/agent-router/providers.md`

| ID | After | Screen | How to reach it | Status |
|---|---|---|---|---|
| `ai-providers` | introduction | The list of the providers of an environment, of two types | Agent Router > Providers | to do |

### `docs/agent-router/publish-an-mcp-server.md`

| ID | After | Screen | How to reach it | Status |
|---|---|---|---|---|
| `ai-tool-server-create` | Procedure | The creation form of a tool server with a service of the environment and one allowed tool | Agent Router > AI Gateways > a gateway > Tools | to do |

### `docs/agent-router/require-a-token.md`

| ID | After | Screen | How to reach it | Status |
|---|---|---|---|---|
| `ai-gateway-access` | Ask for a token | The Access tab with an auth gateway, an audience and two rights on models | Agent Router > AI Gateways > a gateway > Overview > Access | to do |

### `docs/agent-router/tool-servers.md`

| ID | After | Screen | How to reach it | Status |
|---|---|---|---|---|
| `ai-gateway-tools` | introduction | The Tools tab with one tool server and its status | Agent Router > AI Gateways > a gateway > Tools | to do |

### `docs/api-manager/api-groups.md`

| ID | After | Screen | How to reach it | Status |
|---|---|---|---|---|
| `api-group-create` | Create an API group | The API Groups list with one group, and the API instance creation form showing the group choice | API Manager > API Groups | to do |

### `docs/api-manager/api-instances.md`

| ID | After | Screen | How to reach it | Status |
|---|---|---|---|---|
| `api-instance-gateway-select` | Gateway, listener and host name | The Gateway & Access Point field: a gateway chosen, its access points listed, host name mode selected | API Manager > API Instances > create | to do |
| `api-instance-audience-id` | Audience ID (`aud` claim) | The properties block of an API instance showing its audience ID with the copy button | API Manager > API Instances > an API > Overview | to do |

### `docs/api-manager/domains.md`

| ID | After | Screen | How to reach it | Status |
|---|---|---|---|---|
| `domain-add` | Register the domains of a public gateway | The Domains tab of a public gateway with `api.example.com` and `*.example.com` listed | API Manager > Custom Domains > Add Domain | to do |
| `domain-access-point` | Domain filters of a gateway access point (listener) | The Domain filter field of an access point opened, showing the internal host of the gateway and its two domains | API Manager > API Gateways > a gateway > Access points | to do |

### `docs/api-manager/gateway-settings/autoscaling.md`

| ID | After | Screen | How to reach it | Status |
|---|---|---|---|---|
| `gateway-settings-autoscaling` | Procedure | The Scaling tab of a gateway, with autoscaling on | API Manager > API Gateways > a gateway > Overview > Scaling | to do |

### `docs/api-manager/gateway-settings/resources.md`

| ID | After | Screen | How to reach it | Status |
|---|---|---|---|---|
| `gateway-settings-resources` | Procedure | The Resources tab of a gateway, with its defaults | API Manager > API Gateways > a gateway > Overview > Resources | to do |

### `docs/api-manager/gateway.md`

| ID | After | Screen | How to reach it | Status |
|---|---|---|---|---|
| `gateway-access-points` | Access points (listeners) | The access points editor of a gateway: one HTTP and one HTTPS access point, the HTTPS one expanded with its certificate | API Manager > API Gateways > a gateway > Access points | to do |
| `gateway-settings` | Gateway settings | The page of a gateway with its settings: access points, resources, autoscaling, shutdown | API Manager > API Gateways > a gateway | to do |

### `docs/api-manager/policies.md`

| ID | After | Screen | How to reach it | Status |
|---|---|---|---|---|
| `api-policies-overview` | Policy targets: gateway or API instance | The policies of an API instance, the four families visible | API Manager > API Instances > an API > its policies | to do |

### `docs/api-manager/policy-tasks/api-key.md`

| ID | After | Screen | How to reach it | Status |
|---|---|---|---|---|
| `api-manager-policy-tasks-api-key` | Procedure | The API keys rule, with a list chosen and the header filled in | API Manager > API Instances > an API > its policies > the rule | to do |

### `docs/api-manager/policy-tasks/backend-tls.md`

| ID | After | Screen | How to reach it | Status |
|---|---|---|---|---|
| `api-manager-policy-tasks-backend-tls` | Procedure | The Backend TLS setting of a gateway | API Manager > API Gateways > a gateway > Backend TLS | to do |

### `docs/api-manager/policy-tasks/basic-auth.md`

| ID | After | Screen | How to reach it | Status |
|---|---|---|---|---|
| `api-manager-policy-tasks-basic-auth` | Procedure | The user name and password rule, with a list of users chosen | API Manager > API Instances > an API > its policies > the rule | to do |

### `docs/api-manager/policy-tasks/circuit-breaker.md`

| ID | After | Screen | How to reach it | Status |
|---|---|---|---|---|
| `api-manager-policy-tasks-circuit-breaker` | Procedure | The circuit breaker rule, with its four caps | API Manager > API Instances > an API > its policies > the rule | to do |

### `docs/api-manager/policy-tasks/client-traffic.md`

| ID | After | Screen | How to reach it | Status |
|---|---|---|---|---|
| `api-manager-policy-tasks-client-traffic` | Procedure | A client traffic policy on a gateway, with the TLS versions | API Manager > API Gateways > a gateway > its client traffic policies | to do |

### `docs/api-manager/policy-tasks/cors.md`

| ID | After | Screen | How to reach it | Status |
|---|---|---|---|---|
| `api-manager-policy-tasks-cors` | Procedure | The CORS rule, with one origin listed | API Manager > API Instances > an API > its policies > the rule | to do |

### `docs/api-manager/policy-tasks/custom-lua.md`

| ID | After | Screen | How to reach it | Status |
|---|---|---|---|---|
| `api-manager-policy-tasks-custom-lua` | Procedure | A custom policy, with a Lua script written in it | API Manager > API Instances > an API > its policies > the rule | to do |

### `docs/api-manager/policy-tasks/external-auth.md`

| ID | After | Screen | How to reach it | Status |
|---|---|---|---|---|
| `api-manager-policy-tasks-external-auth` | Procedure | The external authentication rule, with the protocol and the service chosen | API Manager > API Instances > an API > its policies > the rule | to do |

### `docs/api-manager/policy-tasks/headers.md`

| ID | After | Screen | How to reach it | Status |
|---|---|---|---|---|
| `api-manager-policy-tasks-headers` | Procedure | The request headers setting of an API instance | API Manager > API Instances > an API > HTTP request headers | to do |

### `docs/api-manager/policy-tasks/ip-rules.md`

| ID | After | Screen | How to reach it | Status |
|---|---|---|---|---|
| `api-manager-policy-tasks-ip-rules` | Procedure | The address rule, with the default action and one rule | API Manager > API Instances > an API > its policies > the rule | to do |

### `docs/api-manager/policy-tasks/jwt.md`

| ID | After | Screen | How to reach it | Status |
|---|---|---|---|---|
| `api-manager-policy-tasks-jwt` | Procedure | The token verification rule, issued by an auth gateway, audience check on | API Manager > API Instances > an API > its policies > the rule | to do |

### `docs/api-manager/policy-tasks/load-balancing.md`

| ID | After | Screen | How to reach it | Status |
|---|---|---|---|---|
| `api-manager-policy-tasks-load-balancing` | Procedure | The load balancing rule, with an algorithm chosen | API Manager > API Instances > an API > its policies > the rule | to do |

### `docs/api-manager/policy-tasks/rate-limit.md`

| ID | After | Screen | How to reach it | Status |
|---|---|---|---|---|
| `api-manager-policy-tasks-rate-limit` | Procedure | The rate limit rule, with a number of requests and a time unit | API Manager > API Instances > an API > its policies > the rule | to do |

### `docs/api-manager/policy-tasks/retry.md`

| ID | After | Screen | How to reach it | Status |
|---|---|---|---|---|
| `api-manager-policy-tasks-retry` | Procedure | The retry rule, with the number of retries and the triggers | API Manager > API Instances > an API > its policies > the rule | to do |

### `docs/api-manager/policy-tasks/timeout.md`

| ID | After | Screen | How to reach it | Status |
|---|---|---|---|---|
| `api-manager-policy-tasks-timeout` | Procedure | The timeout rule, with a request timeout | API Manager > API Instances > an API > its policies > the rule | to do |

### `docs/api-manager/policy-tasks/url-rewrite.md`

| ID | After | Screen | How to reach it | Status |
|---|---|---|---|---|
| `api-manager-policy-tasks-url-rewrite` | Procedure | The URL rewrite setting of an API instance | API Manager > API Instances > an API > URL rewrite | to do |

### `docs/auth/auth-gateway.md`

| ID | After | Screen | How to reach it | Status |
|---|---|---|---|---|
| `auth-gateway-create` | Create an auth gateway | The auth gateway creation form: gateway, HTTPS access point and host name chosen, version select | API Manager > Auth Gateways > create | to do |
| `auth-gateway-addresses` | Issuer, token endpoint, JWKS and discovery URLs | The page of an auth gateway: Token service block and the Discovery document section | API Manager > Auth Gateways > an auth gateway > Overview | to do |
| `auth-gateway-clients-setting` | Clients | The Clients setting: one list chosen, another offered as not available here with Make available, the New list of clients link | API Manager > Auth Gateways > an auth gateway > Clients | to do |

### `docs/auth/client-lists.md`

| ID | After | Screen | How to reach it | Status |
|---|---|---|---|---|
| `client-list-create` | Create a client list | The creation panel for a list of clients: name filled, the note that the list is created empty, the Create button | API Manager > Auth Gateways > an auth gateway > Clients > New list of clients | to do |
| `client-list-add-client` | Register a client | The Add a client panel: name, proof method, client ID, a freshly generated secret, permissions, APIs | Secret Manager > a list of clients > Add a client | to do |

### `docs/auth/settings/clients.md`

| ID | After | Screen | How to reach it | Status |
|---|---|---|---|---|
| `auth-gateway-settings-clients` | Procedure | The Clients tab of an auth gateway, one list chosen | API Manager > Auth Gateways > an auth gateway > Overview > Clients | to do |

### `docs/auth/settings/logging.md`

| ID | After | Screen | How to reach it | Status |
|---|---|---|---|---|
| `auth-gateway-settings-logging` | Procedure | The Logging tab of an auth gateway, the level list opened | API Manager > Auth Gateways > an auth gateway > Overview > Logging | to do |

### `docs/auth/settings/resources.md`

| ID | After | Screen | How to reach it | Status |
|---|---|---|---|---|
| `auth-gateway-settings-resources` | Procedure | The Resources tab of an auth gateway, with its defaults | API Manager > Auth Gateways > an auth gateway > Overview > Resources | to do |

### `docs/auth/settings/sessions.md`

| ID | After | Screen | How to reach it | Status |
|---|---|---|---|---|
| `auth-gateway-settings-sessions` | Procedure | The Sessions tab of an auth gateway, Keep data across restarts on | API Manager > Auth Gateways > an auth gateway > Overview > Sessions | to do |

### `docs/config-sources/templates.md`

| ID | After | Screen | How to reach it | Status |
|---|---|---|---|---|
| `secret-create-configuration` | Lifecycle of a configuration | The creation panel of a configuration: template chosen, the three steps Details, Properties, Distribute | Secret Manager > New configuration | to do |
| `secret-resources-file` | Resources File | A Resources File configuration with two files dropped in | Secret Manager > a Resources File configuration | to do |

### `docs/infra/integration-engine.md`

| ID | After | Screen | How to reach it | Status |
|---|---|---|---|---|
| `env-camel-activate` | Activation | The Integration Engine page of an environment not yet activated, with the Activate button | Infrastructure > Environments > an environment > Integration Engine | to do |
| `env-camel-registry` | Registry | The Registry setting: address, organization, pull secret, CA secret | Infrastructure > Environments > an environment > Integration Engine > Registry | to do |
| `env-camel-maven` | Maven | The Maven setting, with Advanced parameters turned on | Infrastructure > Environments > an environment > Integration Engine > Maven | to do |

### `docs/infra/event-streams.md`

| ID | After | Screen | How to reach it | Status |
|---|---|---|---|---|
| `env-messaging-activate` | Service Activation | The Event Streams page of an environment where the service is not active yet, with its Version field and the Activate Event Streams button | Infrastructure > Environments > an environment > Event Streams | to do |

### `docs/infra/secret-service.md`

| ID | After | Screen | How to reach it | Status |
|---|---|---|---|---|
| `env-secret-activate` | Service Activation | The Secrets page of an environment where the service is not active yet, with its explanation, the link to the documentation and the Activate the secret service button | Infrastructure > Environments > an environment > Secrets | to do |

### `docs/infra/environments.md`

| ID | After | Screen | How to reach it | Status |
|---|---|---|---|---|
| `environment-header-selector` | Current environment: the selector in the console header | The console header with the environment in capitals next to the menu button, and the Select an environment window open with the current one marked | API Manager > any page > the environment at the left of the header | to do |
| `env-services` | Environment services | The page of an environment with its three services and their state | Infrastructure > Environments > an environment | to do |

### `docs/infra/log-exporter.md`

| ID | After | Screen | How to reach it | Status |
|---|---|---|---|---|
| `env-log-destinations` | Destinations | The list of log destinations of an environment, and the panel to create one | Infrastructure > Environments > an environment > Logging | to do |
| `env-log-flows` | Flows | A log flow: application selector and destinations | Infrastructure > Environments > an environment > Logging > a flow | to do |

### `docs/infra/network.md`

| ID | After | Screen | How to reach it | Status |
|---|---|---|---|---|
| `env-network-rule` | Rule definition: peers and ports | An egress rule being edited: who, ports, and the DNS preset | Infrastructure > Environments > an environment > Network > Egress Rules | to do |

### `docs/infra/runtime-planes.md`

| ID | After | Screen | How to reach it | Status |
|---|---|---|---|---|
| `infra-runtime-plane-card` | Attributes of a runtime plane | The list of clusters with their provider, region and health, one managed and one connected by the organization | Environment Manager > Targets > Create target > Cluster | to do |

### `docs/infra/targets.md`

| ID | After | Screen | How to reach it | Status |
|---|---|---|---|---|
| `infra-target-preparation` | Target page | The page of a target on a cluster of the business unit, with the Preparation part and its six lines ready | Environment Manager > Targets > a target | to do |
| `infra-create-target` | Create a target | The Create target screen: identity filled, a healthy cluster selected with its region | Environment Manager > Targets > Create target | to do |

### `docs/library/assets.md`

| ID | After | Screen | How to reach it | Status |
|---|---|---|---|---|
| `assets-asset-page` | Asset page | An asset page: Asset Details, Topics, Version Manager | Assets Explorer > an asset | to do |

### `docs/library/tasks/find-an-asset.md`

| ID | After | Screen | How to reach it | Status |
|---|---|---|---|---|
| `library-tasks-find-an-asset` | Procedure | The catalogue filtered on templates, with the search field | Assets Explorer | to do |

### `docs/library/tasks/manage-versions.md`

| ID | After | Screen | How to reach it | Status |
|---|---|---|---|---|
| `library-tasks-manage-versions` | Procedure | The Version Manager of an asset | Assets Explorer > an asset > Version Manager | to do |

### `docs/library/tasks/publish-an-asset.md`

| ID | After | Screen | How to reach it | Status |
|---|---|---|---|---|
| `library-tasks-publish-an-asset` | Procedure | The Create a New Asset screen, on the choice of the type | Assets Explorer > Create a New Asset | to do |

### `docs/messaging/clusters.md`

| ID | After | Screen | How to reach it | Status |
|---|---|---|---|---|
| `cms-cluster-overview` | introduction | The overview of a cluster that runs: the Component block with its Deployment request link, the Properties block and the Service block with its connection address | Event Streams > Clusters > a cluster | to do |

### `docs/messaging/create-cluster.md`

| ID | After | Screen | How to reach it | Status |
|---|---|---|---|---|
| `cms-create-storage` | Procedure, step 1 | The Create cluster panel on its first step: the three storages, S3 selected | Event Streams > Clusters > Create cluster | to do |
| `cms-create-settings` | Procedure, step 2 | The second step for S3: name, bucket, region and access key filled, TLS and Clients sign in turned on | Event Streams > Clusters > Create cluster > Next | to do |

### `docs/messaging/topics.md`

| ID | After | Screen | How to reach it | Status |
|---|---|---|---|---|
| `cms-cluster-topics` | introduction | The Topics tab of a cluster with two topics, their partitions and their status | Event Streams > Clusters > a cluster > Topics | to do |

### `docs/messaging/users.md`

| ID | After | Screen | How to reach it | Status |
|---|---|---|---|---|
| `cms-cluster-users` | introduction | The Users tab of a cluster with two users, their username and their status | Event Streams > Clusters > a cluster > Users | to do |

### `docs/monitoring/getting-start.md`

| ID | After | Screen | How to reach it | Status |
|---|---|---|---|---|
| `monitoring-embedded-scope` | Scope of the views | An RMIA Observe view inside the console with the business unit and environment selectors visible | Observe > Logs Insight | to do |

### `docs/monitoring/tasks/build-a-dashboard.md`

| ID | After | Screen | How to reach it | Status |
|---|---|---|---|---|
| `monitoring-tasks-build-a-dashboard` | Procedure | A dashboard with panels for requests, errors and response time | Observe > Dashboards | to do |

### `docs/monitoring/tasks/create-an-alert.md`

| ID | After | Screen | How to reach it | Status |
|---|---|---|---|---|
| `monitoring-tasks-create-an-alert` | Procedure | An alert rule being created: what is watched, the threshold, the destination | Observe > Alerts | to do |

### `docs/monitoring/tasks/follow-a-trace.md`

| ID | After | Screen | How to reach it | Status |
|---|---|---|---|---|
| `monitoring-tasks-follow-a-trace` | Procedure | A trace opened: the gateway step, then the integration, then an outgoing call | Observe > Distributed Traces > a trace | to do |

### `docs/monitoring/tasks/read-metrics.md`

| ID | After | Screen | How to reach it | Status |
|---|---|---|---|---|
| `monitoring-tasks-read-metrics` | Procedure | The Metrics view on the requests of an API over the last hour | Observe > Metrics | to do |

### `docs/monitoring/tasks/schedule-a-report.md`

| ID | After | Screen | How to reach it | Status |
|---|---|---|---|---|
| `monitoring-tasks-schedule-a-report` | Procedure | A report being created: the dashboard, the schedule, the recipients | Observe > Reports | to do |

### `docs/monitoring/tasks/search-logs.md`

| ID | After | Screen | How to reach it | Status |
|---|---|---|---|---|
| `monitoring-tasks-search-logs` | Procedure | Logs Insight filtered on one integration, with one entry expanded | Observe > Logs Insight | to do |

### `docs/projects/repos.md`

| ID | After | Screen | How to reach it | Status |
|---|---|---|---|---|
| `projects-repository-page` | Repository page | A repository page: details, releases with Draft and Pre markers, Edit in Web IDE, the Actions menu open | Integration Fabric > Integrations > a repository | to do |

### `docs/projects/tasks/add-a-schema-version.md`

| ID | After | Screen | How to reach it | Status |
|---|---|---|---|---|
| `projects-tasks-add-a-schema-version` | Procedure | An artifact page with its list of versions | Integration Fabric > Schemas > a group > an artifact | to do |

### `docs/projects/tasks/create-a-release.md`

| ID | After | Screen | How to reach it | Status |
|---|---|---|---|---|
| `projects-tasks-create-a-release` | Procedure | The releases of a repository, and the panel that creates one | Integration Fabric > Integrations > a repository > releases | to do |

### `docs/projects/tasks/connect-a-git-provider.md`

| ID | After | Screen | How to reach it | Status |
|---|---|---|---|---|
| `projects-tasks-connect-a-git-provider` | Procedure | The choice of the Git provider, the one in use marked by a blue border and a check | Integration Fabric > Integrations > Git Source > Change source | to do |

### `docs/projects/tasks/create-a-repository.md`

| ID | After | Screen | How to reach it | Status |
|---|---|---|---|---|
| `projects-tasks-create-a-repository` | Procedure | The repository creation wizard, on the step that selects the type of project | Integration Fabric > Integrations > create | to do |

### `docs/projects/tasks/create-a-schema.md`

| ID | After | Screen | How to reach it | Status |
|---|---|---|---|---|
| `projects-tasks-create-a-schema` | Procedure | The format selection when creating a schema: OpenAPI, AsyncAPI, JSON Schema, Avro | Integration Fabric > Schemas > a group > create | to do |

### `docs/projects/tasks/create-from-a-template.md`

| ID | After | Screen | How to reach it | Status |
|---|---|---|---|---|
| `projects-tasks-create-from-a-template` | Procedure | The template selection step, with the search field and one template selected | Integration Fabric > Integrations > create > Create routes from template | to do |

### `docs/projects/tasks/edit-in-the-web-ide.md`

| ID | After | Screen | How to reach it | Status |
|---|---|---|---|---|
| `projects-tasks-edit-in-the-web-ide` | Procedure | A repository page with the Edit in Web IDE action, and its list of commits | Integration Fabric > Integrations > a repository | to do |

### `docs/projects/tasks/manage-a-team.md`

| ID | After | Screen | How to reach it | Status |
|---|---|---|---|---|
| `projects-tasks-manage-a-team` | Procedure | A team page: its members and its permission level | Integration Fabric > a team | to do |

### `docs/projects/tasks/share-as-a-template.md`

| ID | After | Screen | How to reach it | Status |
|---|---|---|---|---|
| `projects-tasks-share-as-a-template` | Procedure | The Actions of a repository, with the choice that marks it as a template | Integration Fabric > Integrations > a repository > Actions | to do |

### `docs/runtime/how-integrations-run.md`

| ID | After | Screen | How to reach it | Status |
|---|---|---|---|---|
| `runtime-concept-build-and-run` | the introduction | The overview of an integration with its build panel and its instance, to show build then run on one screen | Runtime Manager > Integrations > an integration > Overview | to do |

### `docs/runtime/integrations.md`

| ID | After | Screen | How to reach it | Status |
|---|---|---|---|---|
| `runtime-integration-settings` | Integration settings | The page of an integration with its settings listed, and the Add Capability panel open | Runtime Manager > Integrations > an integration > Add Capability | to do |

### `docs/runtime/settings/affinity.md`

| ID | After | Screen | How to reach it | Status |
|---|---|---|---|---|
| `runtime-settings-affinity` | Procedure | The Affinity setting | Runtime Manager > Integrations > an integration > Add Capability > the setting | to do |

### `docs/runtime/settings/build.md`

| ID | After | Screen | How to reach it | Status |
|---|---|---|---|---|
| `runtime-settings-build` | Procedure | The Build setting | Runtime Manager > Integrations > an integration > Add Capability > the setting | to do |

### `docs/runtime/settings/compute.md`

| ID | After | Screen | How to reach it | Status |
|---|---|---|---|---|
| `runtime-settings-compute` | Procedure | The Compute setting | Runtime Manager > Integrations > an integration > Add Capability > the setting | to do |

### `docs/runtime/settings/configuration.md`

| ID | After | Screen | How to reach it | Status |
|---|---|---|---|---|
| `runtime-settings-configuration` | Procedure | The Configuration setting, with a properties configuration chosen and a runtime property | Runtime Manager > Integrations > an integration > Add Capability > the setting | to do |

### `docs/runtime/settings/container.md`

| ID | After | Screen | How to reach it | Status |
|---|---|---|---|---|
| `runtime-settings-container` | Procedure | The Container setting | Runtime Manager > Integrations > an integration > Add Capability > the setting | to do |

### `docs/runtime/settings/cron.md`

| ID | After | Screen | How to reach it | Status |
|---|---|---|---|---|
| `runtime-settings-cron` | Procedure | The Cron Schedule setting, with a schedule | Runtime Manager > Integrations > an integration > Add Capability > the setting | to do |

### `docs/runtime/settings/scaling.md`

| ID | After | Screen | How to reach it | Status |
|---|---|---|---|---|
| `runtime-settings-scaling` | Procedure | The Scaling tab, with autoscaling on | Runtime Manager > Integrations > an integration > Overview > Scaling | to do |

### `docs/runtime/settings/deployment.md`

| ID | After | Screen | How to reach it | Status |
|---|---|---|---|---|
| `runtime-settings-deployment` | Procedure | The Deployment tab | Runtime Manager > Integrations > an integration > Overview > Deployment | to do |

### `docs/runtime/settings/environment.md`

| ID | After | Screen | How to reach it | Status |
|---|---|---|---|---|
| `runtime-settings-environment` | Procedure | The Environment setting, with two variables | Runtime Manager > Integrations > an integration > Add Capability > the setting | to do |

### `docs/runtime/settings/jvm.md`

| ID | After | Screen | How to reach it | Status |
|---|---|---|---|---|
| `runtime-settings-jvm` | Procedure | The JVM setting, with a trusted certificate chosen | Runtime Manager > Integrations > an integration > Add Capability > the setting | to do |

### `docs/runtime/settings/resources.md`

| ID | After | Screen | How to reach it | Status |
|---|---|---|---|---|
| `runtime-settings-resources` | Procedure | The Resources setting, with a configuration and its mount path | Runtime Manager > Integrations > an integration > Add Capability > the setting | to do |

### `docs/runtime/settings/volumes.md`

| ID | After | Screen | How to reach it | Status |
|---|---|---|---|---|
| `runtime-settings-volumes` | Procedure | The Volumes setting, with a storage mounted | Runtime Manager > Integrations > an integration > Add Capability > the setting | to do |

### `docs/runtime/trust-private-certificates.md`

| ID | After | Screen | How to reach it | Status |
|---|---|---|---|---|
| `runtime-jvm-trusted-ca` | 2. JVM setting: Trusted CA Certificates | Same screen as tutorial-jvm-trusted-ca: the JVM setting with a configuration and a file chosen | Runtime Manager > Integrations > an integration > Add Capability > JVM | to do |

### `docs/tutorial/configure.md`

| ID | After | Screen | How to reach it | Status |
|---|---|---|---|---|
| `tutorial-configuration-setting` | Mount the properties with the Configuration setting | The Configuration setting with orders-settings chosen in Property files, the New secret link visible | Runtime Manager > Integrations > orders-api > Add Capability > Configuration | to do |
| `tutorial-environment-setting` | Environment variables | The Environment setting with ORDERS_REGION=eu-west entered | Runtime Manager > Integrations > orders-api > Add Capability > Environment | to do |
| `tutorial-resources-setting` | Mount path of the resource | The Resources setting with orders-catalog chosen and its place set to /etc/orders | Runtime Manager > Integrations > orders-api > Add Capability > Resources | to do |

### `docs/tutorial/deploy.md`

| ID | After | Screen | How to reach it | Status |
|---|---|---|---|---|
| `tutorial-bind-environment` | Environment binding | The integration page with the "Bind to environment" choice open | Runtime Manager > Integrations > orders-api > Bind to environment | to do |
| `tutorial-build-progress` | Build and rollout | The overview of the integration while its image is being built, build panel visible | Runtime Manager > Integrations > orders-api > Overview, right after Apply changes | to do |
| `tutorial-integration-running` | Integration phases and readiness | The overview of the integration once it is running and ready | Runtime Manager > Integrations > orders-api > Overview | to do |

### `docs/tutorial/expose.md`

| ID | After | Screen | How to reach it | Status |
|---|---|---|---|---|
| `tutorial-create-gateway` | 2. Gateway with an HTTPS listener | The gateway creation form: exposure Public, one HTTPS access point on 443 with a certificate | API Manager > API Gateways > create | to do |
| `tutorial-create-api-instance` | 3. API instance routed to the integration service | The API instance form: gateway and access point chosen, host name orders.example.com, backend orders-api | API Manager > API Instances > create | to do |

### `docs/tutorial/first-integration.md`

| ID | After | Screen | How to reach it | Status |
|---|---|---|---|---|
| `tutorial-create-integration` | Integration creation form | The Create Integration panel: name filled, "None — create it on its own", source mode Inline | Runtime Manager > Integrations > Create Integration | to do |
| `tutorial-inline-source` | Route source: YAML, Java or XML DSL | The Sources editor with the YAML route typed in, the language selector visible | Runtime Manager > Integrations > Create Integration > Sources | to do |

### `docs/tutorial/from-git.md`

| ID | After | Screen | How to reach it | Status |
|---|---|---|---|---|
| `tutorial-git-project` | Git source mode: repository, branch, release | The integration form in Git source mode, repository and release chosen | Runtime Manager > Integrations > Create Integration > Source mode Git | to do |

### `docs/tutorial/observe.md`

| ID | After | Screen | How to reach it | Status |
|---|---|---|---|---|
| `tutorial-logs-insight` | Logs | Logs Insight filtered on service.name orders-api, one JSON entry expanded with its trace ID | Observe > Logs Insight | to do |

### `docs/tutorial/scale.md`

| ID | After | Screen | How to reach it | Status |
|---|---|---|---|---|
| `tutorial-keda-autoscaler` | KEDA Autoscaler | The KEDA Autoscaler setting with min and max replica counts and one trigger | Runtime Manager > Integrations > orders-api > Add Capability > KEDA Autoscaler | to do |

### `docs/tutorial/secure.md`

| ID | After | Screen | How to reach it | Status |
|---|---|---|---|---|
| `tutorial-api-key-rule` | A. API key authentication | The API keys rule on the orders API, list orders-keys chosen, header x-api-key | API Manager > API Instances > orders > Security policies > API keys | to do |
| `tutorial-jwt-rule` | C. JWT authentication (OAuth 2.0 client credentials) | The token verification rule: issued by an auth gateway, audience check on, audience of this API filled in | API Manager > API Instances > orders > Security policies > token verification | to do |

### `docs/tutorial/storage.md`

| ID | After | Screen | How to reach it | Status |
|---|---|---|---|---|
| `tutorial-volumes-setting` | Mount it (Volumes) | The Volumes setting: orders-data mounted at /var/orders and an EmptyDir at /tmp/orders | Runtime Manager > Integrations > orders-api > Add Capability > Volumes | to do |

### `docs/tutorial/trust.md`

| ID | After | Screen | How to reach it | Status |
|---|---|---|---|---|
| `tutorial-jvm-trusted-ca` | 2. JVM setting: Trusted CA Certificates | The JVM setting: configuration corp-ca chosen, file corp-ca.pem chosen, "Mounted for you at" line visible | Runtime Manager > Integrations > orders-api > Add Capability > JVM | to do |
