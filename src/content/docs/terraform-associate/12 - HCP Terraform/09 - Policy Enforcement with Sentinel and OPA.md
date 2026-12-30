---
title: "09 - Policy Enforcement with Sentinel and OPA"
description: "Policy as code, enforcement levels and policy sets."
tags:
  - terraform
  - hcp-terraform
  - policy
  - sentinel
  - opa
---

Why care about policy enforcement? Consider this:

1. A developer writes Terraform code to create an S3 bucket
2. The apply finishes without errors
3. The bucket has a policy that allows public access, and customer data is now exposed on the internet

Nobody did anything malicious. It was just a configuration mistake, and a policy could have prevented it.

---

## Policy as Code

Security, compliance and operational requirements written as code.

- Stored in a git repository, version controlled and reviewed through pull requests
- Enforced automatically on every run, with no manual checks

**Without policies**

```mermaid
flowchart LR
  A[Plan] --> B[Apply] --> C[Problem found later,<br/>in production]
```

**With policies**

```mermaid
flowchart LR
  A[Plan] --> B{Policy check}
  B -->|Pass| C[Apply]
  B -->|Fail| D[Blocked before<br/>anything is created]
```

---

## Policy Checks

- Policies are evaluated against the plan, before the infrastructure is created
- A failed policy can block the apply, depending on how it is configured
- Sentinel policies can use the cost estimate, and block a run that goes over budget

> [!info] Failed plans
> If the plan itself fails, the policies are never evaluated.

---

## Sentinel vs OPA

HCP Terraform supports two frameworks, and you can use both at the same time.

| | HashiCorp Sentinel | Open Policy Agent (OPA) |
|---|---|---|
| **Maintained by** | HashiCorp | CNCF |
| **Language** | Sentinel | Rego |
| **Ecosystem** | HashiCorp stack | Cloud native |
| **Ready-made policies** | Yes, from HashiCorp | Community-driven |

### Sentinel example

Every S3 bucket must have an `Owner` tag:

```hcl
import "tfplan/v2" as tfplan

buckets = filter tfplan.resource_changes as _, rc {
  rc.type is "aws_s3_bucket" and
  (rc.change.actions contains "create" or rc.change.actions is ["update"])
}

main = rule {
  all buckets as _, bucket {
    (bucket.change.after.tags else {}) contains "Owner"
  }
}
```

### OPA example

No instance larger than `t3.large`:

```rego
package terraform.policies.instance_type

import input.plan as plan

allowed := {"t3.micro", "t3.small", "t3.medium", "t3.large"}

deny[msg] {
  r := plan.resource_changes[_]
  r.type == "aws_instance"
  not allowed[r.change.after.instance_type]
  msg := sprintf("%v uses a type that is not allowed", [r.address])
}
```

---

## Enforcement Levels

What happens when a policy fails depends on its enforcement level.

### Sentinel

| Level | When a policy fails |
|---|---|
| **Advisory** | Shows a warning and the run continues. Useful for policies you are introducing but don't want to enforce yet |
| **Soft mandatory** | Stops the run, but it can be overridden by someone with the **Manage Policy Overrides** permission. Overrides are logged for auditing |
| **Hard mandatory** | Fails the run. The violation must be fixed. This is the default |

### OPA

| Level | When a policy fails |
|---|---|
| **Advisory** | Shows a warning and the run continues |
| **Mandatory** | Stops the run until the violation is fixed or someone with permission overrides it |

---

## Policy Sets

Policies are not assigned directly to workspaces. You group related ones into a **policy set**, and apply the set to workspaces.

- A set contains either Sentinel or OPA policies, never both. A workspace can have sets of both kinds
- You can exclude workspaces from a set
- Sets can be managed through the UI, VCS or the API

---

## What Policies Can and Cannot Do

| Can | Cannot |
|---|---|
| Block public S3 buckets | Monitor continuously after the deployment |
| Restrict instance types | Remove resources that already break the rules |
| Require certain tags | Confirm that values are real. A policy can check that a KMS key is set, but not that it exists |
| Limit regions | Analyse runtime behaviour |
| Enforce cost limits | |
