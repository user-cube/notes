---
title: "06 - Variable Sets"
description: "Sharing variables between workspaces, and which value wins."
tags:
  - terraform
  - hcp-terraform
  - variables
---

As an organization grows, managing variables one by one becomes difficult. Many are common to several projects, and adding them to every workspace by hand does not scale.

Take credentials, for example:

1. Your project uses credentials to create resources in GCP
2. They were added to each workspace
3. The credentials expire, or are compromised
4. You have to update them in every workspace, one at a time

**Variable sets** solve this. They are reusable collections of variables that you define once and attach to one or more workspaces.

- They can hold both Terraform variables and environment variables
- You update them in one place, and every attached workspace gets the new value
- A workspace can override a value when it needs to

> [!tip] Keep them small
> Use several small sets instead of a single big one. They are easier to manage, and workspaces do not receive variables they don't use.

---

## Scopes

| Scope | Applies to | Ideal for |
|---|---|---|
| **Global** | All current and future workspaces | Organization-wide settings: compliance tags, audit settings and defaults |
| **Project** | All current and future workspaces in a project | Most teams: the team's cloud credentials and tags |
| **Workspace** | Specific workspaces | Workspaces that need the same variables but live in different projects |

> [!warning] Global sets
> Avoid putting team-specific credentials in a global set.

---

## Precedence

The most specific value wins. From highest to lowest:

1. Variable set directly in the workspace
2. Variable set scoped to the workspace
3. Variable set scoped to the project
4. Global variable set

For example, if a set defines `db_read_capacity = 1` and one workspace sets it to `10`, that workspace uses `10` and the others use `1`.

### Good to know

- **Priority variable sets** can override more specific variables
- In CLI-driven workflows, command-line flags and `TF_VAR_` variables override the ones defined in the workspace
- When two sets with the same scope conflict, Terraform uses the **alphabetical order** of the set names
