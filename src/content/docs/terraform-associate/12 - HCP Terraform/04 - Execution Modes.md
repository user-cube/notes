---
title: "04 - Execution Modes"
description: "Remote, local and agent execution."
tags:
  - terraform
  - hcp-terraform
---

Each workspace can use a different execution mode, depending on what you need.

| Mode | Where the plan and apply run | When to use it |
|---|---|---|
| **Remote** | HCP Terraform infrastructure | The default, for most cases |
| **Local** | Your own machine | You only want HCP Terraform for the state |
| **Agent** | An agent you host yourself | Private infrastructure that HCP Terraform cannot reach |

---

## Remote

Runs managed by HCP Terraform are called **remote operations**.

- You and your team can review runs and collaborate on them in the app
- You have full access to the features: Sentinel, cost estimation and notifications

## Local

You can disable remote operations in any workspace by changing its execution mode to Local.

- HCP Terraform only stores and synchronises the state
- Workspace variables and variable sets are **not** evaluated

## Agent

For private or on-premises infrastructure behind a firewall, which HCP Terraform cannot reach directly.

- The plan and apply run on a self-hosted agent
- HCP Terraform and Terraform Enterprise use the same agent to evaluate policies and run Terraform operations
