---
title: Assign Roles and Permissions
sidebar_position: 8
---

RMIA Platform separates two kinds of role in Access Manager. They are **organization-level admin roles**
(assigned when [creating a user](/access/create-user)) and **business-unit roles**, which you
define yourself and grant through **Authorizations** (shown as **RBAC** in the menu).

![A user holds organization-level admin roles on the account and business-unit roles through a grant; each role is a set of permissions scoped to the unit or to chosen environments](/img/access/rbac-model.drawio.png)

## How permissions, roles and grants fit together

```
User → Role → Permission → Scope (business unit / environments) → Resource
```

A user is assigned a **role**; the role carries a set of **permissions** picked from the
platform's catalog; each permission applies to the whole business unit or only to chosen
environments. Read [RBAC Principles](/access/rbac-principles) for the full model.

## Role definition

Business-unit roles are created and edited on the business unit's **Roles Base Access** tab. Pick
the permissions, optionally restrict them to environments, and save. You can also clone a role or
import one from JSON. The step-by-step walkthrough is in
[Create and Manage Roles](/access/create-and-manage-roles).

## Grant on a business unit

1. In Access Manager, open **RBAC** (Authorizations).
2. Pick the user, the business unit, and one or more of its roles.
3. Confirm. The grant is active immediately.

Members can also be added with their roles directly from the business unit's **Members** tab.

## Deactivate, reactivate or delete a grant

A grant can be **activated**, **deactivated**, or **deleted** at any time from the same view,
without touching the user's account itself. Changing a role's permissions takes effect for every
user who holds it.
