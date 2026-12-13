---
title: Secret Reference
sidebar_position: 2
---

**Secrets** lists the **sensitive** configurations of the business unit, that is credentials, tokens,
keys and certificates.

## What makes a configuration a secret

Its template. Templates such as Secure Properties, TLS Certificate, API Keys or Client
Credentials are sensitive by nature; Properties and Resources File are not. See
[Templates](/config-sources/templates).

Certificates are the exception, since their two templates are listed under the **Certificates** menu,
not among the templates of **Secrets**. See
[the certificate templates](/config-sources/templates#for-gateways-and-apis).

## Available Operations

A secret is managed from its page. Each operation takes effect for every consumer that references the secret.

| Operation | Effect |
|---|---|
| **New configuration** | Create from a template |
| Edit | Change values; consumers pick the change up as described in the [overview](/config-sources/getting-start#what-changing-a-configuration-triggers) |
| **Distribute to environment** | Make it available in one more environment |
| **Delete distribution** | Withdraw it from an environment |
| **Delete configuration** | Remove it everywhere |

## Display of sensitive values

Values are masked until revealed. Values kept as fingerprints are never shown again.

The content of a configuration whose template is sensitive is never loaded with its page. The
**Content** block stays covered, with the list of the values it holds. **Show content** checks
again that your role has the **View** permission on the configuration, then reads the values from
the vault and shows them, ready to edit. After 30 seconds without a key pressed, a click or a
mouse move, the block is covered again and the page forgets the values.

When the template of a sensitive configuration does not keep its values in the vault, they cannot
be shown. The content can still be changed with the pencil of the **Content** block, which writes
new values over the stored ones; its name and description stay as they were.

The **Actions** menu, next to **Access**, holds **Edit** for the name and the description, and
**Delete**, which asks to type the name of the configuration before removing it.

:::danger[Deleting a configuration that is in use]
Deleting a configuration, or withdrawing its distribution, breaks what references it at the
next restart or reload. An integration no longer starts, and a policy refuses every caller. Remove
the references first.
:::

## Secret Rotation

Rotating a secret without interrupting callers means that the old and the new value are both accepted for a while. How to achieve that depends on the kind of secret.

| Kind | Rotation without interruption |
|---|---|
| API key list | Add the new key, move callers, remove the old key |
| OAuth client secret | Generate a new secret on the client, deploy it to the application |
| TLS certificate | Replace the certificate in the same configuration before it expires |
| Database password in Secure Properties | Change it at the source and in the configuration, then restart the integration |

:::tip[Rotate in place]
Keep the same configuration and change its value. Creating a new configuration means updating
every reference to it.
:::
