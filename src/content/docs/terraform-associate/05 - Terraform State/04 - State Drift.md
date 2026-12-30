---
title: "04 - State Drift"
description: "What happens when the infrastructure changes outside Terraform."
tags:
  - terraform
  - state
  - drift
---

Drift is when the state no longer matches the real infrastructure. It usually happens because someone changed the infrastructure without going through Terraform.

When you run `terraform plan`, Terraform refreshes the state and reports that something changed outside Terraform. You then have two options.

## Accept the Change

1. Run `terraform apply -refresh-only` to update the state to match the infrastructure
2. Update your `.tf` files to reflect the change. Until you do, the plan keeps showing differences

## Revert the Change

Run `terraform apply`. It overrides whatever was changed outside Terraform.

---

## Refresh-Only Mode

| Command | What it does |
|---|---|
| `terraform plan -refresh-only` | Shows what would change in the state file. Safe: nothing is modified. Use it to investigate drift without committing to anything |
| `terraform apply -refresh-only` | Updates the state, but **not** the infrastructure. Use it after reviewing the drift and deciding to accept it |
