---
title: "01 - Terraform File Structure and Organization"
description: "How to structure Terraform projects across multiple files — conventions, common filenames, and generated files."
tags:
  - terraform
  - configuration
  - organization
---

As infrastructure grows, keeping every resource, variable and output in a single file becomes hard to read and maintain. The common practice is to split the Terraform code into several smaller files, grouped by responsibility.

> [!note] Terraform does not enforce a file structure
> The `.tf` files in the same directory are processed together, as if they were a single file. You can reference resources across files with no extra configuration: Terraform resolves the dependencies automatically.

---

## Common Files

| File | Contents |
|---|---|
| `main.tf` | The main infrastructure resources |
| `variables.tf` | Declarations of all input variables |
| `outputs.tf` | Outputs shown in the terminal or used as inputs for other modules |
| `providers.tf` | Declaration and configuration of the providers |
| `terraform.tfvars` | Values assigned to the variables (usually in `.gitignore`) |

### Typical project structure

```
.
├── main.tf
├── variables.tf
├── outputs.tf
├── providers.tf
├── terraform.tfvars
├── .terraform.lock.hcl
└── .terraform/
```

---

## Automatically Generated Files

### `terraform.tfstate`

The state file Terraform generates to record the current state of the infrastructure it manages. Do not edit it by hand.

> [!note]
> This file does not exist locally when you use **remote state** (e.g. S3, HCP Terraform). The state is stored and managed remotely.

### `terraform.tfstate.backup`

A backup of the previous state, created automatically when Terraform updates the state. It lets you recover if something goes wrong during an apply.

### `.terraform.lock.hcl`

Records the exact versions of the installed providers, so the whole team uses the same ones.

> [!important] Keep it in version control
> Unlike `terraform.tfstate`, `.terraform.lock.hcl` **should be committed** to the repository, to keep environments and team members consistent.

### `.terraform/`

Directory created by `terraform init`. It contains the downloaded provider binaries and cached modules. Add it to `.gitignore`.

---

## Recommended `.gitignore`

```gitignore
# State files
terraform.tfstate
terraform.tfstate.backup

# Variable values (may contain sensitive data)
*.tfvars
*.tfvars.json

# Provider plugins and cache
.terraform/

# Override files (local use)
override.tf
override.tf.json
*_override.tf
*_override.tf.json
```

> [!warning] `terraform.tfvars` and secrets
> The `terraform.tfvars` file can contain sensitive values, such as passwords or tokens. Make sure it is in `.gitignore` before your first commit.
