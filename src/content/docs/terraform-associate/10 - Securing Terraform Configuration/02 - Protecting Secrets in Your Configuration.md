---
title: "02 - Protecting Secrets in Your Configuration"
description: "What sensitive = true protects, and what it does not."
tags:
  - terraform
  - security
  - secrets
---

Suppose your configuration needs a password:

```hcl
variable "db_password" {
  description = "Database password"
  type        = string
}

resource "aws_db_instance" "main" {
  identifier        = "mydb"
  engine            = "postgres"
  instance_class    = "db.t3.micro"
  allocated_storage = 20
  username          = "dbadmin"
  password          = var.db_password
}
```

Values you do not mark as sensitive can be printed in the output of `terraform plan`. That is especially dangerous in CI/CD pipelines, where the logs are stored.

## Sensitive Variables

A small change prevents this kind of leak:

```hcl
variable "db_password" {
  description = "Database password"
  type        = string
  sensitive   = true
}
```

Terraform now hides the value:

```
+ password = (sensitive value)
```

| Protects | Does not protect |
|---|---|
| Hides the value in `terraform plan` and `terraform apply` | The value is still stored in the state file |
| Keeps it out of the logs | It is visible to anyone who opens the state |
| Redacts it in error messages | It is still sent to the provider |
| Works for variables and outputs | Nothing is encrypted: it only masks the output |

---

## Sensitive Outputs

```hcl
output "database_endpoint" {
  description = "Database connection endpoint"
  value       = aws_db_instance.main.endpoint
}

output "database_password" {
  description = "Database password"
  value       = aws_db_instance.main.password
  sensitive   = true
}
```

```
Outputs:

database_endpoint = "mydb.abc123.us-east-1.rds.amazonaws.com:5432"
database_password = <sensitive>
```

The value no longer appears in the console or the logs, but it can still be read on purpose:

```bash
terraform output database_password
```

> [!warning] Prevents accidents, not access
> `sensitive` avoids exposing credentials by mistake. It does not stop someone with access from reading them.
