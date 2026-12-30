---
title: "02 - Remote State Configuration"
description: "Storing state in a remote backend, with locking."
tags:
  - terraform
  - state
  - backend
---

Remote state is configured inside the `terraform` block:

```hcl
terraform {
  backend "<type>" {
    # backend-specific configuration
  }
}
```

State is normally stored through the `backend` block. The exception is HCP Terraform, which uses the `cloud` block instead.

- **Backend type** — where the state is stored: `s3`, `azurerm`, `gcs` and so on
- **Backend configuration** — settings specific to that backend
- **State locking** — optional, but strongly recommended. Some backends lock automatically; others need configuration

> [!info] Locking on S3
> Locking used to need a DynamoDB table. Recent Terraform versions no longer need it: S3 supports locking natively with `use_lockfile = true`.

---

## Example: S3

```hcl
terraform {
  backend "s3" {
    bucket       = "prd-state-bucket"
    key          = "prd/terraform.tfstate"
    region       = "us-east-1"
    use_lockfile = true
  }
}
```

> [!important] Run `terraform init`
> The `backend` block must sit inside the `terraform` block. Every time you add or change a backend, run `terraform init` again.

---

## Local vs Remote State

| | Local state | Remote state |
|---|---|---|
| **Good for** | Solo projects and learning | Teams and production |
| **Collaboration** | None | Shared by the whole team |
| **Locking** | Only on your own machine | Shared, on backends that support it |
| **Security** | Plaintext file on disk | Encryption and access control, depending on the backend |
| **Backups** | Nothing automated | Versioning, depending on the backend |
| **Cost** | None | Needs initial setup, and the storage service may be paid |
