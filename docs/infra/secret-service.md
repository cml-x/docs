---
title: Secret Service Reference
sidebar_position: 6.5
---

The **Secret Service** connects an [environment](/infra/environments) to
[Secret Manager](/config-sources/getting-start). Credentials, certificates and settings stay in
Secret Manager; the configurations you [make available](/config-sources/configs) to the
environment reach its applications, which use them by name. A change made in Secret Manager
reaches the environment within a minute.

A configuration made available to an environment whose service is not activated does not reach
its applications.

## Service Activation

{/* screenshot: env-secret-activate */}

Open the environment, go to **Secrets**, then **Activate the secret service**. The service has
no setting. Then click **Apply** on the environment and choose **All**, or the secret service
alone. The page shows whether the service is healthy.

## Service Status

| Message | Meaning |
|---|---|
| `Waiting for the operator of the cluster` | The service is being set up on a target |
| `Signs in to Vault in … as …` | The target reads its configurations |
| `Cannot sign in to Vault in … as …` | The target was not prepared to read configurations: contact support |

## See also

- [Secret and Configuration Model](/config-sources/getting-start)
- [Camel Integration Service Reference](/infra/camel-integration-service)
