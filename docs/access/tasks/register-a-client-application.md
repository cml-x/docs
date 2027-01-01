---
title: Register an OpenID Connect Client Application
sidebar_position: 8
---

Let an application of yours sign its users in with the accounts of your organization, over OpenID Connect.

## How it works

A client application belongs to a [business unit](/access/organization-and-business-units). Registering it gives a **client ID**, and a **client secret** when the application can keep one. The application then reads the **discovery URL** to find the authorization and token endpoints and the signing keys.

Every application uses the authorization code flow.

:::info[Not for calls between programs]
A program that calls the platform API without a person uses a [service account](/access/connected-apps).
:::

## Prerequisites

- The right to manage the business unit.
- The address at which your application receives users after sign-in.

## Procedure

{/* screenshot: access-tasks-register-a-client-application */}

1. In **Organization**, open the business unit, then its **Client Applications** tab.
2. Choose **Add an application**, then its type.
3. Enter the name and the **Redirect URIs**. **Add a URL** gives another field.
4. For a web application, choose the **Authentication method**, then add.
5. Copy the **client secret** if the application has one. It is shown once.
6. Set the client ID, the secret and the discovery URL in your application.

## Application types

| Type | Where sign-in is handled | Authentication |
|---|---|---|
| **Single-page application** | In the browser | PKCE, without a secret |
| **Mobile or desktop application** | On the user's device | PKCE, without a secret |
| **Web application** | On your server | Secret in the header, secret in the body, or PKCE |

The type is fixed once the application is created.

## Parameters

| Field | What it is | Default |
|---|---|---|
| **Redirect URIs** | Where users return after they sign in. The application must send exactly one of them. | — |
| **Post-logout redirect URIs** | Where users return after they sign out. | — |

## Settings applied at creation

Every application is created with these settings. The console does not show or change them afterwards.

| Setting | Value | Effect |
|---|---|---|
| **Access token type** | JWT | An API can check the token by itself, with the signing keys |
| **Refresh token** | Yes | Users stay signed in after the access token expires, if the application requests the `offline_access` scope |
| **Roles in the access token** | Yes | The token carries the roles of the user in the business unit |
| **Roles in the ID token** | No | |
| **Profile in the ID token** | Yes | The name and the email address, when requested |
| **Clock tolerance** | 0 seconds | |
| **Accept http addresses** | Yes | `http` redirect URIs are accepted. Register only `https` ones for production |

## Connection values

The page of the application shows the values to configure, each with a copy button.

| Value | Use |
|---|---|
| **Discovery URL** | Ends with `/.well-known/openid-configuration`; most libraries need only this address and the client ID |
| **Issuer** | The expected `iss` claim of the tokens |
| **Client ID** | Identifies the application |

It also lists the endpoints that the discovery document publishes, for a library that cannot read it.

| Endpoint | Name in the discovery document |
|---|---|
| **Authorization** | `authorization_endpoint` |
| **Token** | `token_endpoint` |
| **User info** | `userinfo_endpoint` |
| **Signing keys (JWKS)** | `jwks_uri` |
| **Token introspection** | `introspection_endpoint` |

## Behavior and limits

- A lost secret cannot be read again. **Regenerate the secret** gives another one, and the former stops working at once.
- Changing from PKCE to a method with a secret generates a secret, shown once.
- A list of addresses can be changed, but its last address cannot be removed.
- **Deactivate** refuses new sign-ins and can be undone. **Delete** cannot.
- A business unit cannot be deleted while it has a client application.
- The page warns when the settings depart from the OpenID Connect standard, for example when no redirect URI is registered.

## See also

- [Organization and Business Units](/access/organization-and-business-units)
- [Service Account Reference](/access/connected-apps)
