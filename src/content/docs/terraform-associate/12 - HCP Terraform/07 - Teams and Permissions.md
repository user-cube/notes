---
title: "07 - Teams and Permissions"
description: "Users, teams, permission levels and RBAC."
tags:
  - terraform
  - hcp-terraform
  - permissions
---

- Each account belongs to a user, and a user can belong to several organizations
- Inside an organization, users are grouped into **teams**
- Teams are given access to specific projects or workspaces

Granting access by project and by workspace are both valid. In practice, most organizations use a mix of the two.

---

## How Permissions Work

- **Additive** — when more than one permission applies, you get the most permissive one
- **Least privilege** — grant only what each team needs

---

## The Owners Team

Every organization has an **owners** team with full access to everything.

- It cannot be deleted
- HashiCorp recommends keeping it very small and auditing it regularly
- It is for managing the organization, not for day-to-day work. Think of it as root access

---

## Team Settings

**Visibility**

- **Visible** — every member of the organization can see the team
- **Secret** — only the team's members and the organization owners can see it

**Team tokens**

- Designed for API operations on workspaces
- Have the same access to the workspaces as the team
- A team used to be limited to one token. It can now have several

---

## Permission Levels

| Level | Scope | Permissions |
|---|---|---|
| **Organization** | The broadest: manage workspaces, policies and VCS connections, or view all workspaces | Set individually |
| **Project** | A project and all its workspaces | Read, Write, Maintain, Admin or Custom |
| **Workspace** | One specific workspace | Read, Plan, Write, Admin or Custom |

---

## Role-Based Access Control (RBAC)

The same team can have different permissions in different places:

```mermaid
flowchart TB
  O[Organization owners] --> T1[Web team]
  O --> T2[Platform team]
  T1 -->|Write| W1[Web dev workspaces]
  T1 -->|Plan| W2[Web prd workspaces]
  T2 -->|Read| W2
  T2 -->|Admin| W3[Platform workspaces]
```
