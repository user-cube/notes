---
title: "04 - Reading Secrets from External Stores"
description: "Fetching secrets from a dedicated secrets manager."
tags:
  - terraform
  - security
  - secrets
---

Instead of keeping secrets in your Terraform code, use a tool built to manage them:

- AWS Secrets Manager
- HashiCorp Vault
- Azure Key Vault
- GCP Secret Manager

These tools handle rotation and encryption at rest, and give you a **single source of truth** for credentials.

```mermaid
flowchart LR
  A[Secrets manager] -->|read at run time| B[Terraform]
  B -->|configures| C[Resource]
```

---

## Example: AWS Secrets Manager

```hcl
data "aws_secretsmanager_secret_version" "db_pass" {
  secret_id = "production/database/password"
}

resource "aws_db_instance" "main" {
  identifier        = "mydb"
  engine            = "postgres"
  instance_class    = "db.t3.micro"
  allocated_storage = 20
  username          = "dbadmin"
  password          = data.aws_secretsmanager_secret_version.db_pass.secret_string
}
```

- Terraform reads the secret only when it runs
- The password is not in any of your `.tf` files
- The provider takes care of talking to the secrets manager

> [!warning] It still ends up in the state
> A data source stores what it reads, so the password is in the state file. To avoid that, see [[06 - Ephemeral Values and Write-Only Arguments]].

The example is specific to AWS, but the pattern is similar for the other providers.
