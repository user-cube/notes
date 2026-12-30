---
title: "05 - Securing State Files"
description: "Encryption, access control and locking for the state."
tags:
  - terraform
  - security
  - state
---

The state contains the full configuration of the resources Terraform created, including sensitive values such as passwords, keys and tokens. By default it is plaintext JSON, and it is not encrypted unless your backend does it or you configure it.

| Local state | Remote state |
|---|---|
| Unencrypted on your laptop | Stored in a central place, not on your local disk |
| Easy to commit to git by accident | Encryption at rest on most backends |
| Hard to share with a team | Access controlled with IAM or RBAC |
| No access control | Audit logs are usually available |

---

## Example: Encrypted Remote State

```hcl
terraform {
  backend "s3" {
    bucket       = "terraform-state"
    key          = "prod/network/terraform.tfstate"
    region       = "us-east-1"
    use_lockfile = true

    encrypt    = true            # server-side encryption
    kms_key_id = "<kms_key_arn>" # use your own KMS key
  }
}
```

- `encrypt = true` on its own uses AES-256 with keys managed by S3
- Adding `kms_key_id` uses your KMS key instead, which is generally the recommended option

With this configuration, the state is encrypted at rest in S3, locking prevents corruption, and access is controlled by IAM policies.

> [!info] Not too late
> You can add encryption from the start, or migrate the state later in a project that already exists.

---

## Layers of Protection

| Layer | What it gives you |
|---|---|
| **Access control** (IAM/RBAC) | Only authorised people and roles read the state, with separate read and write permissions and an audit trail |
| **State locking** | No simultaneous changes, which protects the state from corruption |
| **Encryption** | Protection at rest, with your own keys if compliance requires it |

## Checklist

- Use remote state
- Enable encryption at rest
- Restrict access: not everyone on the team needs to read the state
- Enable state locking

> [!important] Assume there are secrets in the state
> It is hard to keep every secret out of the state. The goal is to limit who can access it and where it is stored.
