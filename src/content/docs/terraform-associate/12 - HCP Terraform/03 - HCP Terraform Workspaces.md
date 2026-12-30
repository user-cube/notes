---
title: "03 - HCP Terraform Workspaces"
description: "What a workspace contains, and the three workflows."
tags:
  - terraform
  - hcp-terraform
  - workspaces
---

Workspaces are the most important building block in HCP Terraform.

> [!warning] Same name, different concept
> HCP Terraform workspaces are **not** the same as CLI workspaces.

| CLI workspaces | HCP Terraform workspaces |
|---|---|
| Same configuration, several state files | A complete working environment |
| Managed with `terraform workspace` | Managed through the UI, CLI or API |
| Lightweight state isolation | Configuration, state, variables, settings, credentials and run history |

For CLI workspaces, see [[06 - Terraform Workspaces]].

---

## What a Workspace Contains

Everything Terraform needs to manage a collection of infrastructure:

| Part | Details |
|---|---|
| **Configuration** | The `.tf` files, linked from version control (VCS) or uploaded through the CLI |
| **State file** | Encrypted at rest, with a version history you can roll back to |
| **Variables** | Terraform and environment variables, with masking for sensitive values |
| **Run history** | A full audit trail of every plan and apply |
| **Execution settings** | Execution mode, Terraform version and auto-apply |
| **Permissions** | Which teams have access |

> [!tip] Terraform version
> The version is set in the workspace, so everyone uses the same one, whatever they have installed locally.

At the top level there is the **organization**, which can have many workspaces, all isolated from each other. It is common for several workspaces to point to the same repository. They still remain isolated.

---

## Pull Requests

When a developer opens a pull request, HCP Terraform can run a plan automatically. The team reviews it, and the apply can then be manual or automatic.

```mermaid
flowchart LR
  A[Pull request] --> B[Automatic plan] --> C[Team review] --> D[Merge] --> E[Apply<br/>manual or automatic]
```

---

## Choosing a Workflow

When you create a workspace, you choose what triggers its runs:

| Workflow | Triggered by | Best for |
|---|---|---|
| **Version control** | Changes in a linked repository | Traceability and transparency |
| **CLI-driven** | The Terraform CLI | People who are comfortable with the CLI |
| **API-driven** | The HCP Terraform API | Custom integrations and pipelines. The most flexible, but often the most complex |
