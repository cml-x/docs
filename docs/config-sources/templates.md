---
title: Configuration Template Reference
sidebar_position: 4
---

A **template** is a kind of configuration. It decides which fields a configuration has and what
it is used for. When you create a configuration you first choose its template; the right form
then appears.

This page describes every template, what to put in it, and where it is used.

## Where the console lists the templates

Templates have no menu entry of their own. **Secrets**, in the menu of Secret Manager, opens the
configurations of the business unit, sorted by template.

| Screen width | What **Secrets** opens | Choosing a template |
|---|---|---|
| Medium or large | Every configuration, with the templates listed on the left under **All configurations** | Shows its configurations on the right; the list of templates stays in place |
| Small | The templates alone, on the whole page, with a search field | Opens its configurations on the whole page; the trail at the top leads back to the templates |

The list of a template carries a search field and **New configuration**, which creates a
configuration of that template. **Access** opens the whole template to a role; it is shown to
those who decide access.

## Template summary

The table lists the templates by who consumes the configuration; the sections below describe each one.

| Template | Holds | Used by |
|---|---|---|
| [Properties Configuration](#properties-configuration) | Settings as `key=value` | Integrations |
| [Secure Properties Configuration](#secure-properties-configuration) | Sensitive settings as `key=value` | Integrations |
| [Resources File](#resources-file) | One or several files | Integrations |
| [Secure Resources File](#secure-resources-file) | One or several sensitive files | Integrations, the registry of an environment |
| [Git Repository Credentials](#git-repository-credentials) | Access to a private Git repository | Integrations built from a private repository |
| [SSH Key](#ssh-key) | A user name and its SSH private key | What reads the Secret by its name, for an SFTP server or a host that signs in with a key |
| [Database Connection](#database-connection) | The JDBC address of a database, a user name and its password | What reads the Secret by its name |
| [Image Registry](#image-registry) | Access to a container registry | RMIA Integration Engine |
| [Maven Settings](#maven-settings) | Maven `settings.xml` | RMIA Integration Engine |
| [TLS Certificate](#tls-certificate) | A certificate, its private key and its authority | Gateways, messaging brokers, the Kafka log destination |
| [Issued Certificate](#issued-certificate) | A request for a certificate, issued by the platform's Vault in each environment | What reads a `kubernetes.io/tls` Secret by its name |
| [S3 Credentials](#s3-credentials) | An AWS access key | Messaging brokers on S3 |
| [Username and Password](#username-and-password) | A user name and its password | Log destinations, PostgreSQL storage of messaging brokers |
| [Kafka User Password](#kafka-user-password) | The password of an Event Streams user | Event Streams users |
| [Kafka Connection](#kafka-connection) | The address of a Kafka cluster, an account and the certificate authority | Kafka clients |
| [API Keys](#api-keys) | Keys, one per client | API key policy |
| [Basic Auth Users](#basic-auth-users) | Users and passwords | User name and password policy |
| [Client Credentials](#client-credentials) | A client ID and its secret | Sign-in policy |
| [Lua Script](#lua-script) | A script | Custom policies |
| [Auth Gateway Clients](#auth-gateway-clients) | Applications allowed to obtain tokens | Auth gateways |
| [AI Provider Key](#ai-provider-key) | The key of a provider of AI models or of an MCP server | AI providers and tool servers |
| [Logging API Key](#logging-api-key) | One API key | Log destinations |
| [Logging Splunk HEC Token](#logging-splunk-hec-token) | A Splunk token | Splunk log destination |
| [Private Link Shared Key](#private-link-shared-key) | A key shared with a remote network | IPsec private links |

## Lifecycle of a configuration

{/* screenshot: secret-create-configuration */}

1. **Create** it from a template and fill it in.
2. **Make it available** to the environments that need it. A configuration that exists but was
   not made available to an environment cannot be used there.
3. **Choose** it in the field that asks for it. Every such field only offers the configurations
   of the templates it accepts, and lets you create one or make one available without leaving
   the form.

Passwords, keys and tokens are hidden on the page of a configuration until you ask to see them.
Some values are kept only as a fingerprint and **cannot be read back** at all. These are the keys of an
API keys list, the passwords of basic auth users, and the secrets of clients. Copy them when
they are made.

## For integrations

### Properties Configuration

Settings written as `key=value`, one per line, or loaded from a `.properties` file.

```properties
orders.timeout=30
orders.retries=3
```

An integration loads them as a property file when the configuration is chosen in its
**Configuration** setting.

### Secure Properties Configuration

The same as a Properties Configuration, for sensitive values such as passwords. The content is
hidden on its page until you ask to see it.

### Resources File

{/* screenshot: secret-resources-file */}

One or several **files**, dropped into the form. Each file is kept under its own name.

An integration receives them as files:

- with its **Resources** setting, at the place you choose;
- with its **JVM** setting, for the certificate authorities it trusts. See
  [Trust a Private Certificate Authority](/runtime/trust-private-certificates).

### Secure Resources File

The same as a Resources File, for sensitive files such as keystores, whose content is hidden on
the page until you ask to see it. Also accepted for the certificate authority of the
[registry of an environment](/infra/integration-engine#registry).

### Git Repository Credentials

Access to a private Git repository, for integrations built from it.

| Field | What it is |
|---|---|
| **Git Provider** | GitHub, GitLab, Gitea or another |
| **Repository URL** | Such as `https://github.com/org/repo` or `git@github.com:org/repo.git` |
| **Access Token** | Issued by the provider |
| **Username**, **Email** | Optional; needed by some providers |

### SSH Key

A user name and its SSH private key, for an SFTP server or any host that signs in with a key.

| Field | What it is |
|---|---|
| **Username** | The account on the server |
| **Private Key** | The private key, in OpenSSH or PEM format |
| **Passphrase** | Optional; only when the private key is protected by one |
| **Known Hosts** | Optional; the public keys of the servers, one `known_hosts` line each, so that the connection is made only to them |

In each environment the configuration is made available to, the Secret of its name holds
`username`, `ssh-privatekey`, `passphrase` and `known_hosts`. The last two are empty when the
fields are left empty. No setting of the console offers this template in a list yet.

### Database Connection

The address of a database reached by JDBC, with the user name and password that sign in to it.

| Field | What it is |
|---|---|
| **JDBC URL** | Such as `jdbc:postgresql://db.example.com:5432/orders` |
| **Username** | The account on the database |
| **Password** | Its password |

The Secret of its name holds `url`, `username` and `password`. As with an SSH Key, no setting of
the console offers this template in a list yet.

## For the environment

### Image Registry

Access to the container registry the integrations of an environment are published to.

| Field | What it is | Default |
|---|---|---|
| **Registry** | Its address | `index.docker.io` |
| **Username**, **Password**, **Email** | The account used | — |
| **Skip TLS verification** | Accept a certificate that cannot be verified | Off |
| **Use HTTP** | Reach the registry without encryption | Off |

Chosen as the **Pull Secret** of the
[registry of an environment](/infra/integration-engine#registry).

### Maven Settings

The Maven configuration used when integrations are built.

| Field | What it is |
|---|---|
| **Maven Settings** | The content of `settings.xml`. Required. |
| **Maven Security Settings** | The content of `settings-security.xml`, when passwords in the settings are encrypted. |

Chosen in the [Maven setting of an environment](/infra/integration-engine#maven).

### Private Link Shared Key

The key an environment and a remote network agree on to open an IPsec
[private link](/infra/private-links). At least 20 characters, without quotes or spaces. It can be
generated on its page.

## For gateways and APIs

The two certificate templates are not listed with the others under **Secrets**. They have their
own menu, **Certificates**, which opens on two cards. **PKI Automatic Certificate** lists the
configurations of [Issued Certificate](#issued-certificate) and **Custom Certificate** those of
[TLS Certificate](#tls-certificate). Each list, and the page of each certificate, works as for any
other template, with search, creation, access by role, content, environments and deletion.

A field that takes a certificate, such as the HTTPS access point of a gateway, offers the
configurations of both templates.

### TLS Certificate

A certificate, its private key and the certificate of the authority that signed it, in PEM format,
pasted or loaded from a file. It is stored as a `kubernetes.io/tls` Secret with the keys `tls.crt`,
`tls.key` and `ca.crt`.

| Field | What it is |
|---|---|
| **Certificate** | The certificate, with its intermediates |
| **Private Key** | The key of that certificate |
| **Certificate Authority** | The certificate of the authority that signed it, which is what the other side trusts |

`ca.crt` is the authority, never a copy of the certificate, because the platform does not use self-signed
certificates.

Used for, as is an [Issued Certificate](#issued-certificate):

- the **HTTPS access points** of a [gateway](/api-manager/gateway);
- the certificate a gateway presents to a backend that requires one;
- the certificate authority of the registry of an environment;
- the certificate of the servers of a [messaging broker](/messaging/clusters#security);
- the authority and the client certificate of a Kafka [log destination](/infra/log-exporter#log-destinations).

### Issued Certificate

A request for a certificate, not a certificate. The configuration holds a name and durations;
nothing in it is secret. In each environment it is made available in, the Vault Secrets Operator
asks the PKI engine of the platform's Vault for a certificate of its own and writes it as a
`kubernetes.io/tls` Secret with the keys `tls.crt`, `tls.key` and `ca.crt`.

| Field | What it is |
|---|---|
| **Name** | The common name the certificate is issued for |
| **Other names** | Subject alternative names, separated by commas |
| **IP addresses** | IP subject alternative names, separated by commas |
| **Valid for** | Required. The duration of each certificate, in days or hours, one year by default and one year at most |
| **Renew before the end** | How long before its end a certificate is replaced. 30 days by default, or half of **Valid for** when it is shorter than 60 days; it follows **Valid for** until you change it, and must stay shorter than it |

What differs from [TLS Certificate](#tls-certificate):

- The private key is generated in the environment and never leaves it. Neither Vault nor the
  console holds it, and the page of the configuration shows the request only.
- Each environment has a different certificate and key for the same request, with its own end
  date.
- Renewal needs no action. Changing the request (**Change request**) has a new certificate
  issued in every environment the configuration is available in.
- `ca.crt` is the authority of the Vault PKI engine. A client that must trust these certificates
  imports that authority.

## For messaging

### S3 Credentials

An AWS access key, made of an **Access key ID** and a **Secret access key**, stored under `AWS_ACCESS_KEY_ID` and
`AWS_SECRET_ACCESS_KEY`. Chosen as the **Access key** of a
[messaging broker on S3](/messaging/clusters#storage).

### Username and Password

A user name and its password, stored under the keys `username` and `password`. Every
configuration that holds only these two values uses this template, whatever signs in with them.

Used for:

- the authentication of a [log destination](/infra/log-exporter#log-destinations), which can be Elasticsearch,
  OpenSearch, Loki, an HTTP endpoint or Kafka over SASL, whose mechanism is set on the destination;
- the **Credentials** of a [messaging broker on PostgreSQL](/messaging/clusters#storage).

Configurations made with the former templates **Logging Basic Auth** and **Kafka SASL
Credentials** hold the same keys. They are still shown and changed in Secret Manager, but
selectors offer them again only once they carry the `username-password` label.

### Kafka User Password

The user name and password of an [Event Streams user](/messaging/users#change-the-password), created
by **Save as secret** on the page of that user.

The Secret already exists in the environment, where the operator of the cluster creates it with the
user. This configuration has the same name and changes only the content of that Secret, so it has an
effect only in the environment of the user. For a client running elsewhere, use
[Kafka Connection](#kafka-connection).

### Kafka Connection

What a Kafka client needs to connect to a cluster over SCRAM, namely its address, the security
protocol, the sign-in method, a user name, a password and the certificate authority to trust.

The Secret holds `bootstrap.servers`, `security.protocol`, `sasl.mechanism`, `sasl.jaas.config`,
`username`, `password` and `ca.crt`, the keys of the Secret an
[Event Streams user](/messaging/users#connection-secret) gets. `sasl.jaas.config` is built from the
user name and the password, so a new password is entered once.

### API Keys

A list of keys, **one per client**. The name of the client is what your service receives when the
policy forwards the caller's identity. A key cannot be read back once saved.

Chosen in the [API key rule](/api-manager/reference/security-policy#api-key-authentication) of a security policy.

### Basic Auth Users

A list of users with their passwords. Passwords are kept as fingerprints, so they cannot be
recovered, only replaced.

Chosen in the [user name and password rule](/api-manager/reference/security-policy#http-basic-authentication)
of a security policy.

### Client Credentials

A **client ID** and its **client secret**, as issued by an identity provider for your
application.

Chosen in a [sign-in policy](/auth/configure-oidc).

### Lua Script

A script stored once and used in any number of
[custom policies](/api-manager/reference/lua-policy). It runs on each request and response.

### Auth Gateway Clients

A list of the applications allowed to obtain tokens from an
[auth gateway](/auth/auth-gateway). A list is created empty and filled in on its page. See
[Lists of Clients](/auth/client-lists).

## For AI gateways

### AI Provider Key

The key given by a provider of AI models, such as OpenAI or Anthropic, or by an MCP server. It is
stored under `apiKey`, and cannot be read back once saved.

Chosen as the **Key** of a [provider](/agent-router/providers) or of a
[tool server](/agent-router/tool-servers). The AI gateway presents it, and the applications never
receive it.

## For log destinations

These hold the credentials a [log destination](/infra/log-exporter#log-destinations) needs.

### Logging API Key

One API key, for destinations that authenticate with a key, such as Datadog or Elasticsearch.

A Kafka destination takes its credentials from [Username and Password](#username-and-password)
and its certificates from [TLS Certificate](#tls-certificate).

### Logging Splunk HEC Token

The token of a Splunk HTTP Event Collector.
