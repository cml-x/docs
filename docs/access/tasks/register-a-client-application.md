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
3. Enter the name and the **Redirect URIs**, one per line.
4. Set the tokens if the defaults do not suit your application, then add.
5. Copy the **client secret** if the application has one. It is shown once.
6. Set the client ID, the secret and the discovery URL in your application.

## Application types

| Type | Where sign-in is handled | Authentication |
|---|---|---|
| **Web application** | On your server | Secret in the header, secret in the body, or PKCE |
| **Single-page application** | In the browser | PKCE, without a secret |
| **Mobile or desktop application** | On the user's device | PKCE, without a secret |

The type is fixed once the application is created.

## Parameters

| Field | What it is | Default |
|---|---|---|
| **Redirect URIs** | Where users return after they sign in. The application must send exactly one of them. | — |
| **Post-logout redirect URIs** | Where users return after they sign out. | — |
| **Additional origins** | Other addresses the browser may call the sign-in service from. Single-page applications only. | — |
| **Accept http addresses** | Allows `http` redirect URIs, for development. | Off |
| **Access token type** | **Opaque**, checked by asking the sign-in service, or **JWT**, which an API can check by itself. | Opaque |
| **Refresh token** | Keeps users signed in after the access token expires. The application requests the `offline_access` scope. | Off |
| **Roles in the access token**, **Roles in the ID token** | Adds the roles of the user in the business unit. | Off |
| **Profile in the ID token** | Adds the name and the email address, when requested. | Off |
| **Clock tolerance** | Accepted clock difference, from 0 to 5 seconds. | 0 |

## Connection values

The page of the application shows the values to configure, each with a copy button.

| Value | Use |
|---|---|
| **Discovery URL** | Ends with `/.well-known/openid-configuration`; most libraries need only this address and the client ID |
| **Issuer** | The expected `iss` claim of the tokens |
| **Client ID** | Identifies the application |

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
