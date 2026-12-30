---
title: "03 - Locals"
description: "Using local values to avoid repeating yourself."
tags:
  - terraform
  - hcl
  - locals
---

Mistakes creep in when the same value is repeated in many places. Local values solve this: you define the value once and reference it everywhere. When it changes, you update a single line.

- Locals can be referenced anywhere in the same module
- You can have as many `locals` blocks as you like

```hcl
locals {
  app_name    = "my-app"
  environment = "dev"
}
```

> [!info] `locals` vs `local`
> The block is called `locals`, but you reference a value with `local.<name>`.

---

## Example

```hcl
locals {
  environment = "dev"
  prefix      = "myorg"
}

resource "github_repository" "dev_repo" {
  name        = "${local.prefix}-${local.environment}-repo"
  visibility  = "private"
  description = "Terraform-managed repo for the dev environment"
}

resource "github_team" "awesome_people" {
  name        = "${local.prefix}-${local.environment}-team"
  description = "My awesome team"
  privacy     = "closed"
}
```

## Locals Inside Locals

A local can reference other locals:

```hcl
locals {
  app_team = "customer-experience"
}

locals {
  common_tags = {
    Name    = "${var.server_name}-${var.app}"
    AppTeam = local.app_team
  }
}

resource "aws_instance" "web_server" {
  ami           = data.aws_ami.ubuntu.id
  instance_type = "t3.micro"
  subnet_id     = var.public_subnet_id

  tags = local.common_tags
}
```

> [!warning] Circular references
> If two locals reference each other, Terraform fails with an error.

---

## Benefits

- **Centralised logic** — the value is updated in a single place
- **Clean code** — less clutter, and it is obvious where a value comes from
- **Lower risk** — changing one local is less error-prone than changing every hardcoded copy

## When to Use Them

- **Computed or derived values**, such as naming conventions
- **Repeated values**, such as the common tags above
- **Long expressions**, to split them into smaller, readable pieces
