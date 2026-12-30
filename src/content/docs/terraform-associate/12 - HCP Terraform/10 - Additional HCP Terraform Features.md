---
title: "10 - Additional HCP Terraform Features"
description: "Health assessments, run triggers, change requests and the explorer."
tags:
  - terraform
  - hcp-terraform
---

> [!tip] For the exam
> You are expected to know these features at a high level.

---

## Health Assessments

They answer one question: how do we know our infrastructure is still correct?

Someone may have changed something outside Terraform, causing drift between the code and the real infrastructure. When this feature is enabled, HCP Terraform assesses your workspaces automatically, about every 24 hours.

- **Drift detection** — compares the infrastructure in your code with the real one. *Did anyone change something outside Terraform?*
- **Continuous validation** — evaluates `check` blocks, preconditions and postconditions. *Do our custom rules still pass?*

```mermaid
flowchart LR
  A[Provision] --> B[Monitor] --> C[Detect and notify] --> D[Remediate]
  D --> B
```

- When something is wrong, the workspace shows a health warning
- Available in the Standard and Premium tiers, not in the free one
- Can be enabled per workspace, or enforced for the whole organization

---

## Run Triggers

Workspaces often depend on each other. For example, a **firewall** workspace may use the subnets defined in a **networking** workspace to create its rules.

If the network team adds two subnets, the firewall workspace knows nothing about them until someone runs a new plan. With a run trigger, a successful apply in `networking` automatically queues a run in `firewall`.

```mermaid
flowchart LR
  A[networking<br/>source workspace] -->|successful apply| B[firewall<br/>run queued]
```

- Connect a workspace to one or more **source workspaces**, the ones it depends on
- A run is queued only after a **successful apply** in the source workspace
- Each workspace can have up to 20 source workspaces

---

## Change Requests

As the number of workspaces grows, some will need updates, upgrades, new versions or fixes. Change requests are to-do items you can attach to them.

- They can be created directly from the explorer, and are tracked in each workspace
- Teams can be notified when there is a new one
- Available in the Standard and Premium tiers, not in the free one

---

## Explorer

Gives you the big picture of your organization.

- Filter by type and use case
- Create change requests
- Save views you use often
