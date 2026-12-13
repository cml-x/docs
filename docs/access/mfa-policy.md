---
title: MFA Policy Reference
sidebar_position: 5
---

The MFA policy decides whether a second factor is required at sign-in, for whom, and which
methods are offered.

Rationale: [Why require a second factor](/access/sign-in-and-identity-model#why-require-a-second-factor).

## Enforcement Switches

![A person signs in through the identity provider or with a local account; the MFA policy adds a second factor; the session says who they are, and roles decide what they may do](/img/access/sign-in-path.drawio.png)

Two switches decide who is asked for a second factor. The second one exists because users of an external identity provider usually already pass a second factor there.

| Setting | Effect |
|---|---|
| **Require MFA** | Every user must set up a second factor at the next sign-in |
| **Local MFA Only** | Users who sign in through an external identity provider are not asked, because their provider is trusted for it |

## Reminder for an account without a second factor

An account created by self-registration is signed in at once, before any enrollment. When a
switch above applies to a signed-in user who has no second factor, the console says so in an
orange band at the top of the home page, with a link to the **Security** tab of the profile.

| Behaviour | Detail |
|---|---|
| What triggers it | **Require MFA** or **Local MFA Only** is on, and the user has neither a second factor nor a passkey set up |
| With **Local MFA Only** | Shown only to a user who signed in with a password |
| What it blocks | Nothing. It is a reminder, and the user keeps working |
| When it goes | On the next visit of the home page once a second factor is set up |

## Second-Factor Methods

You choose which methods users may enroll. They are not equivalent, since a code typed by the user can be captured by a fake sign-in page and a security key cannot.

| Method | Kind | Resists phishing |
|---|---|---|
| **Authenticator App (TOTP)** | Second factor | No |
| **OTP Email** | Second factor | No |
| **OTP SMS** | Second factor | No |
| **Security Keys (U2F/WebAuthn)** | Second factor, or multi-factor with user verification | Yes |

A second factor (2FA) proves possession. A multi-factor method (MFA) with user verification (a
security key with a PIN or a biometric check) proves possession and presence in one step.

:::tip[Prefer security keys for administrators]
A security key or a device's biometric check verifies the site it talks to, so it cannot be
replayed on a fake page. Codes sent by SMS or email can.
:::

## Before enforcing

- Announce it. Users enroll at their next sign-in and cannot skip it.
- Keep at least two administrators enrolled with a security key.
- A user who loses a factor is helped from their page in [Users](/access/users).

## Related pages

- [Enforce multi-factor authentication](/access/tasks/require-mfa)
- [Login, password and lockout policies](/access/settings)
