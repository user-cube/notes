---
title: "01 - Refactoring Terraform State"
description: "Reorganising state with moved, removed and import blocks."
tags:
  - terraform
  - state
  - refactoring
---

Sometimes you need to reorganise the state without changing the infrastructure:

- You renamed a resource in the code
- You are reorganising your modules
- You want to adopt infrastructure that was created outside Terraform
- You want to stop managing something with Terraform

Without refactoring tools, Terraform does not understand what you mean. It simply destroys and creates things based on what changed in the code.

---

## The Old Way

You used to do this with commands: `terraform state mv`, `terraform state rm` and `terraform import`.

- They run outside your code, so they are **not versioned**, which goes against managing everything as code
- They are **hard to review**, because they do not appear in a pull request
- They are **risky**: the state changes immediately, so a mistake takes effect at once

## The New Way: Configuration Blocks

| Block | What it does | When to use it |
|---|---|---|
| `moved` | Tells Terraform a resource has a new address | Renaming resources or refactoring code |
| `removed` | Terraform stops managing a resource | Handing it over to another team, or taking it out of Terraform |
| `import` | Terraform starts managing an existing resource | Adopting resources that were created by hand |

These blocks:

- Are declared in your `.tf` files and versioned with the rest of the code
- Can be reviewed by the whole team
- Are part of the normal plan and apply, so you see what will happen before it happens

The workflow is the one you already know: **write → plan → apply**.

---

## `moved` Block

It takes two arguments: `from`, the current address, and `to`, the new one.

```hcl
moved {
  from = aws_instance.server
  to   = aws_instance.web_server
}

moved {
  from = aws_s3_bucket.data
  to   = module.storage.aws_s3_bucket.data
}

moved {
  from = module.old_app
  to   = module.new_app
}
```

This affects only the state file, not the infrastructure. The resource block at the new address must already be written before you apply the move.

### Workflow

1. **Write** the resource at its new address
2. **Write** the `moved` block
3. **Plan** and check that it shows 0 to add, 0 to change and 0 to destroy, with only move operations
4. **Apply**. It should be quick, since only the state changes
5. **Delete** the `moved` block afterwards, if your team prefers not to keep it

---

## `removed` Block

Makes Terraform stop managing a resource. `from` is the resource to remove from the state.

```hcl
removed {
  from = google_sql_database_instance.prd_db_1

  lifecycle {
    destroy = false
  }
}
```

> [!warning] `destroy = false`
> This is what keeps the real resource alive. Without it, Terraform destroys the resource as well as removing it from the state.

The resource block must be deleted from your code too. Otherwise Terraform complains that the resource still exists in the configuration.

### Workflow

1. **Write** the `removed` block
2. **Delete** the resource block from your configuration
3. **Plan** and check that it does what you expect
4. **Apply** the removal from the state
5. **Delete** the `removed` block afterwards, if your team prefers not to keep it

---

## `import` Block

Brings an existing resource under Terraform's management. `to` is the address in your code, and `id` is the identifier the provider uses.

```hcl
import {
  to = aws_s3_bucket.logs
  id = "my-existing-logs-bucket"
}

resource "aws_s3_bucket" "logs" {
  bucket = "my-existing-logs-bucket"
}
```
