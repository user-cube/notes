---
title: "06 - Ephemeral Values and Write-Only Arguments"
description: "Keeping secrets out of the state altogether."
tags:
  - terraform
  - security
  - secrets
  - ephemeral
---

Even when you follow every step in the previous notes, some values still end up in the state. Ephemeral values and write-only arguments solve that.

---

## Ephemeral Values

Introduced in **Terraform 1.10**. They exist only in memory while Terraform runs, and are never written to the state or plan files. They are computed on every run and discarded right after use.

```hcl
variable "database_password" {
  description = "Password for the database"
  type        = string
  sensitive   = true
  ephemeral   = true
}
```

`ephemeral = true` keeps the value out of the plan and the state. Combine it with `sensitive = true` to keep it out of logs and outputs too.

### Where they can be used

- Local values
- Provider blocks
- Ephemeral resources
- Ephemeral variables
- Ephemeral outputs
- Provisioner blocks, although provisioners are considered an antipattern today
- Write-only arguments

> [!warning] Not in normal arguments
> A normal resource argument has to be saved in the state, but an ephemeral value disappears after use. If you mix them, Terraform returns an error. Use a write-only argument instead.

### Example: provider credentials

```hcl
variable "github_owner" {
  type        = string
  description = "GitHub organisation"
}

variable "github_token" {
  type        = string
  description = "GitHub token"
  sensitive   = true
  ephemeral   = true
}

provider "github" {
  owner = var.github_owner
  token = var.github_token
}
```

This works without further changes, because provider configuration is not stored in the state.

---

## Ephemeral Resources

A separate type of block: neither a `data` nor a `resource`.

- Fetches data at run time and keeps it in memory
- Never saves anything to the state
- Terraform opens it when it is needed and closes it when it is done

```hcl
# Data source: stored in the state
data "azurerm_key_vault_secret" "db" {
  name         = "database-password"
  key_vault_id = var.key_vault_id
}

# Ephemeral resource: NOT stored in the state
ephemeral "azurerm_key_vault_secret" "db" {
  name         = "database-password"
  key_vault_id = var.key_vault_id
}
```

The syntax is very similar to a data source, but it leaves no trace in the state.

Use it to:

- Fetch a value from a vault
- Read temporary credentials
- Retrieve dynamic tokens

Which ephemeral resources exist depends on the provider's developers.

---

## Write-Only Arguments

Introduced in **Terraform 1.11**. They let you pass temporary values to a managed resource without saving them to the plan or the state. Each provider defines which write-only arguments its resources support.

```hcl
resource "aws_db_instance" "web" {
  instance_class      = "db.t3.micro"
  allocated_storage   = 5
  engine              = "postgres"
  username            = "example"
  skip_final_snapshot = true

  password_wo         = ephemeral.azurerm_key_vault_secret.db.value
  password_wo_version = 1
}
```

> [!info] What the version is for
> Terraform cannot compare a value it does not store, so it cannot tell when the password changes. Increase `password_wo_version` to signal an update.

---

## Putting It Together

```mermaid
flowchart LR
  A[Secrets manager] --> B[Ephemeral resource<br/>in memory only]
  B --> C[Write-only argument]
  C --> D[Real resource]
  C -.->|never written| E[State file]
```

| | Normal argument | Write-only argument |
|---|---|---|
| **Example** | `password` | `password_wo` + `password_wo_version` |
| **Stored in the state** | Yes | No |
| **Accepts ephemeral values** | No | Yes |
| **How to update** | Change the value | Change the value and increase the version |
