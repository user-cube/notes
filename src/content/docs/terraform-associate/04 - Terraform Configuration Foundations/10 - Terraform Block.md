---
title: "10 - Terraform Block"
description: "Configuring Terraform itself: versions, providers and backend."
tags:
  - terraform
  - hcl
  - configuration
  - versioning
---

The `terraform` block configures how Terraform itself behaves in a project:

- Which Terraform version the project needs
- Which providers are required, and which versions
- How the state is managed and where it is stored

It prevents version mismatches and gives the whole team the same foundation.

---

## Example

```hcl
terraform {
  required_version = "~> 1.10.0"

  required_providers {
    aws = {
      source  = "hashicorp/aws"
      version = "5.87.0"
    }
  }

  backend "s3" {
    bucket = "prd-bucket"
    key    = "state/terraform.tfstate"
    region = "us-east-2"
  }
}
```

This says that:

- Terraform must be a `1.10.x` version
- The AWS provider must be exactly version `5.87.0`
- The state is stored remotely, in the S3 bucket `prd-bucket` in `us-east-2`, at the path `state/terraform.tfstate`

---

## Version Constraints

### Exact version

```hcl
terraform {
  required_version = "1.9.8"

  required_providers {
    aws = {
      source  = "hashicorp/aws"
      version = "5.77.0"
    }
  }
}
```

With no operator, only that exact version is accepted. Use it when you need absolute control, for example when you rely on something that exists only in that version.

### Minimum version: `>=`

```hcl
terraform {
  required_version = ">= 1.9.8"

  required_providers {
    aws = {
      source  = "hashicorp/aws"
      version = ">= 5.77.0"
    }
  }
}
```

Accepts that version or anything newer. Use it when you are comfortable with changes in the provider.

> [!warning] Major versions too
> `>=` has no upper limit, so it also accepts new **major** versions, which can include breaking changes.

### Pessimistic constraint: `~>`

```hcl
terraform {
  required_version = "~> 1.9.8"

  required_providers {
    aws = {
      source  = "hashicorp/aws"
      version = "~> 5.77.0"
    }
  }
}
```

Only the **last number** you wrote is allowed to increase. Here that means `1.9.8` or newer within `1.9.x`, and `5.77.x` for the provider.

Use it when you want patch updates automatically but prefer to review minor versions by hand.

| Constraint | Accepts |
|---|---|
| `1.9.8` | Only `1.9.8` |
| `>= 1.9.8` | `1.9.8` and anything newer |
| `~> 1.9.8` | `1.9.8` up to, but not including, `1.10.0` |
| `~> 1.9` | `1.9` up to, but not including, `2.0` |
