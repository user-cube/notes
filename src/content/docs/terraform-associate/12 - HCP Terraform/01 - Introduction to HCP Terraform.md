---
title: "01 - Introduction to HCP Terraform"
description: "What HCP Terraform adds on top of Terraform."
tags:
  - terraform
  - hcp-terraform
---

HCP Terraform is a HashiCorp service that helps with collaboration, remote state and workflow automation. It is **not a different version of Terraform**: it changes where and when your Terraform code runs.

- **Secure remote state** — encryption at rest and state locking
- **Team collaboration** — shared workspaces with RBAC and audit logs
- **Remote execution** — runs happen in a consistent environment, with no local dependencies
- **Governance and policy** — policy enforcement, cost estimation and drift detection

---

## Terraform vs HCP Terraform

| Terraform | HCP Terraform |
|---|---|
| Defines infrastructure as code | Manages remote state |
| Free, with source code available | Consistent runs across environments |
| Large set of providers | Team collaboration and RBAC |
| Reusable modules from the public registry | Private module registry |
| Plans changes before applying them | Policy enforcement with Sentinel and OPA |
| Runs locally, under your control | Cost estimates, audit logs and compliance |

Everything you know still works the same way: the CLI commands, version control, CI/CD pipelines and automation. HCP Terraform adds collaboration, auditing and state management on top.

You do not have to migrate everything at once. You can move only the state first, keep running locally, and switch to remote runs when you are ready.

---

## Workflow

The workflow is still **write → plan → apply**:

```mermaid
flowchart LR
  A[Write<br/>on your machine] --> B[Plan<br/>HCP Terraform] --> C[Review<br/>by the team] --> D[Apply<br/>HCP Terraform]
```

1. **Write** — you still write code locally
2. **Plan** — runs remotely, so the team can review it before anything is applied
3. **Apply** — runs in HCP Terraform, which creates the infrastructure and updates the remote state

The commands are the same. They run on remote machines, and you get the results back in your terminal.

| | Remote execution (default) | Local execution |
|---|---|---|
| **Where it runs** | HCP Terraform infrastructure | Your machine |
| **State** | HCP Terraform | HCP Terraform |
| **Features** | Most features available | Limited |
| **Recommended for** | Teams | Special cases |

---

## Connecting

After creating an account, add a `cloud` block inside the `terraform` block:

```hcl
terraform {
  cloud {
    organization = "my-org"
    hostname     = "app.terraform.io"

    workspaces {
      project = "networking-development"

      tags = {
        layer  = "networking"
        source = "cli"
      }
    }
  }
}
```

See [[02 - Connecting and Authenticating]].

---

## Tiers

| Tier | Highlights |
|---|---|
| **Free** | State storage and basic features, with up to 500 managed resources |
| **Essentials** | More features, including stacks and unlimited applies |
| **Standard** | For companies: drift detection, golden patterns, audit events and policy enforcement |
| **Premium** | Multi-cloud enterprises: private VCS, run tasks and module revocation |

> [!info] This changes
> Tiers and limits are updated from time to time. Check HashiCorp's pricing page for the current ones.
