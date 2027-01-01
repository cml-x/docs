---
title: Organization and Business Units
sidebar_position: 2.5
---

Everything in the platform sits in a two-level structure made of an **organization**, which contains
**business units**. Understanding the two levels explains why a colleague cannot see your
integration, why a role created in one place does not exist in another, and where to grant
what.

![An organization contains business units; each business unit holds its members, roles, repositories, configurations and environments](/img/access/organization-business-units.drawio.png)

## Organization Level

The organization is **your company on the platform**. There is one per customer, created when
the platform is first set up. It has an **Organization ID** and a **Primary Domain**, shown on
its page.

What belongs to the organization is what concerns *people and how they sign in*:

| Belongs to the organization | Managed in |
|---|---|
| Users and service accounts | Access Manager, in [Users](/access/users) and [Service accounts](/access/connected-apps) |
| Identity providers | Access Manager, in [Identity Providers](/access/identity-providers) |
| MFA, login, password and lockout policies | Access Manager, in [MFA Policy](/access/mfa-policy) and [Sign-in policies](/access/settings) |
| The list of business units | The **Organization** page |
| Organization administrators | [Users](/access/users) |

An account therefore exists **once**, for the whole organization. What that account may do is
decided separately, business unit by business unit.

## Business unit

A business unit is the **boundary of work and of access** inside the organization, such as a team, a
department, a product line or a subsidiary. It is what you select at the top of the console, and
everything you then see belongs to it.

A business unit owns:

| Owned by a business unit | Why it matters |
|---|---|
| **Members and roles** | A role is defined in one business unit and grants nothing in another |
| **Repositories, releases, schemas** | Source is visible to the members of the unit only |
| **Configurations and secrets** | A credential of one unit cannot be mounted by another |
| **Targets and environments** | Each unit has its own stages, on the clusters it chose |
| **Integrations, gateways, APIs** | Everything deployed, through its environments |
| **Client applications** | Each unit registers the [applications](/access/tasks/register-a-client-application) that sign their users in |
| **Telemetry** | Logs, metrics and traces are read per business unit |

:::warning[A business unit is a hard boundary]
No role, configuration or gateway is shared across business units. Two
teams that must share a gateway or a secret belong in the same business unit, with roles that
separate what each may do.
:::

## How the two levels relate

| Question | Level | Example |
|---|---|---|
| Can this person sign in, and how? | Organization | Account, identity provider, second factor |
| Which units exist? | Organization | `payments`, `logistics` |
| What may this person do? | Business unit | Role *Platform Editor Access* in `payments` |
| Where does it run? | Business unit, then environment | Environment `production` of `payments` |

A person has **one account** in the organization and **as many grants as business units** they
work in. Someone who works for two teams has two grants, possibly with different roles.

## Environments, inside a business unit

An [environment](/infra/environments) belongs to exactly one business unit. It is the third
level of the structure, and the one at which a role can be **restricted**. A role may allow
deployments in `development` and not in `production`. See
[RBAC model](/access/rbac-principles).

## Designing your business units

Split according to **who must be kept apart**, which often differs from the org chart.

| Situation | Choice |
|---|---|
| One team, several stages | One business unit, several environments |
| Two teams sharing gateways and secrets, with different rights | One business unit, different roles |
| Two teams that must not see each other's source, secrets or traffic | Two business units |
| A subsidiary with its own cluster and its own administrators | Its own business unit |

:::tip[Start with few business units]
Roles and environment restrictions already separate duties inside a unit. Create a new business
unit only when isolation must be complete, since it cannot be relaxed afterwards without moving
resources.
:::

## Create a business unit

On the **Organization** page, **Create Business Unit** asks for a name. The unit is created
empty. Add environments, then members and roles.

## Deleting a business unit or an organization

Removing a business unit or an organization is a **critical action with contractual
implications**. It is not done with a button.

### Conditions for deleting a business unit

The console deletes a business unit only when it is **empty**. When the Delete dialog of the
Organization page opens, each application of the console is asked what the unit still holds:

| Resource | Where you remove it | What is counted |
|---|---|---|
| Environments | The **Environments** page | The environments you created. The one the platform gives every business unit is not counted |
| Targets | The **Targets** page | The targets you created. The platform's own target is not counted |
| Repositories | The **Repositories** page | Every repository of the business unit |
| Schemas | The **Schema Registry** page | Every schema of the registry group of the business unit |
| Client applications | The **Client Applications** tab of the business unit | Every application registered there, active or not |

While one of them remains:

- the **Delete** button stays disabled, whatever you type;
- the dialog names what remains and how many, for example *2 repositories and 1 environment*;
- the link **Deletion conditions** of the dialog opens this section.

Two further rules apply:

- **A check that cannot be made refuses the deletion.** If an application does not answer, or
  if you are not allowed to list one of these resources, the console cannot tell that the unit
  is empty, and treats it as not empty. Try again, or ask an organization administrator.
- **The check is repeated when you confirm.** A resource created between the opening of the
  dialog and the confirmation still blocks the deletion.

:::note[Empty does not mean ended]
These resources are what the console checks. Integrations, gateways, configurations and
members are not part of the check, and removing them all does not end the service of the
business unit. See below.
:::

### What a deletion does and does not do

The **Delete** action asks you to type the name of the unit. Once the conditions above are met,
it only removes the business unit **from view**:

| What the Delete button does | What it does not do |
|---|---|
| Removes the business unit from the console | Stop its integrations, gateways and environment services |
| | Release the resources it uses on its runtime planes |
| | Stop the billing of those resources |

:::danger[A deleted business unit keeps running and keeps being billed]
After a deletion from the console, everything the business unit owns **stays active** and
continues to be invoiced according to your billing mode. See your billing policy. You simply no
longer see it. Do not use the Delete button to stop a service or to reduce a bill.
:::

### To end a service

Ending the service of a business unit, or of a whole organization, is a request made through
the appropriate channels (your account contact or the support desk) and not an operation of
the console.

- It is handled as a contractual change, under the terms of your agreement.
- **Processing can take several weeks.** Plan it ahead of the date you need.
- Until it is confirmed as complete, the resources remain active and billed.
- **What is kept after the request, and for how long, is set by your agreement.** The retention
  period starts with the request, not with a deletion from the console.

:::warning[Reduce consumption yourself in the meantime]
What you can do at once, from the console, is stop what consumes. You can **undeploy** the integrations
and gateways of the business unit and **recycle** the services of its environments. That reduces
what runs; it does not end the service or the contract.
:::

:::tip[Before asking for an end of service]
Export what you must keep (repositories, schemas, configurations you are entitled to read)
and tell the teams that call the APIs of the unit. Once the service is ended, none of it can be
recovered from the console.
:::

## Who administers what

| Role | Scope | Can |
|---|---|---|
| Organization administrator | The whole organization | Manage users and policies; acts as administrator of **every** business unit |
| Organization viewer | The whole organization | Read every business unit, change nothing |
| Business unit administrator | One business unit | Everything in that unit, including its roles and members |
| Member with roles | One business unit | What the roles allow |

### What the console shows by organization role

The console reads the roles a user holds as a member of the organization and leaves out what
they do not open. The identity provider refuses the same actions on its own.

| Organization role | Opens |
|---|---|
| `ORG_USER_MANAGER` | The Access Manager, in the main menu and by its address |
| `ORG_PROJECT_CREATOR` | Creating a business unit, and the members and roles pages of each one |

Without `ORG_PROJECT_CREATOR`, the business units of the organization stay listed and cannot be
opened. A role given or withdrawn applies at the next page load.

## Related pages

- [RBAC model](/access/rbac-principles) explains how roles are structured and checked
- [Create and manage roles](/access/create-and-manage-roles)
- [Access design and reference matrix](/access/access-design) gives profiles and roles for a reference organization
- [Runtime planes](/infra/runtime-planes) shows where the environments of a unit run
