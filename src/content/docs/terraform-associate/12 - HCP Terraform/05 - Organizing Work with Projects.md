---
title: "05 - Organizing Work with Projects"
description: "Grouping workspaces and managing them together."
tags:
  - terraform
  - hcp-terraform
  - projects
---

As the number of workspaces grows:

- The organization becomes complex to manage
- Workspaces have to be changed one at a time, which is slow and error-prone
- There is no clean way to separate the boundaries between teams
- Effort is duplicated: several teams may need the same variables, updated by hand in each place

**Projects** solve this.

```mermaid
flowchart TB
  O[Organization] --> P1[Project: networking]
  O --> P2[Project: applications]
  P1 --> W1[Workspace: network-dev]
  P1 --> W2[Workspace: network-prd]
  P2 --> W3[Workspace: app-dev]
  P2 --> W4[Workspace: app-prd]
```

---

## Organization

- The top-level account in HCP Terraform
- Contains all the teams, projects and workspaces
- Where the organization-wide settings are defined

## Projects

- Group related workspaces
- Let you manage team permissions, variable sets and the execution mode for a whole group of workspaces
- **Team permissions** — grant a team access to a project, and it automatically gets access to every workspace added later
- **Execution mode** — inherited from the organization to the project, and from there to the workspaces. Each level can override it

### Rules

- A workspace belongs to only **one** project
- There is always a default project. It can be renamed, but not deleted
- Workspaces can be moved between projects
- Only **empty** projects can be deleted
