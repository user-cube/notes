---
title: "03 - Keeping Secrets out of Version Control"
description: "Using TF_VAR_ environment variables instead of files."
tags:
  - terraform
  - security
  - secrets
  - variables
---

Credentials often live in a variables file. A careless `git add .` is enough to commit that file and expose them.

Environment variables avoid the problem, because the secret never sits in a file inside the project:

```bash
export TF_VAR_db_password="example-password"
export TF_VAR_api_key="example-api-key"

terraform apply
```

Terraform automatically loads every variable that starts with `TF_VAR_`.

The declaration in your code does not change:

```hcl
variable "db_password" {
  description = "Database password"
  type        = string
  sensitive   = true
}
```

---

## Benefits

- Secrets are not stored in files in your project
- They cannot be committed, because there is no file to commit
- Ideal for CI/CD pipelines, which can store secrets and inject them as environment variables
- Combined with `sensitive = true`, the value stays out of version control **and** out of the logs

> [!warning] Still in the state
> When these values are used in a resource, they are stored in the state. Anyone who can read the state can read them.

> [!tip] Safety net
> Add `*.tfvars`, `*.tfstate` and `*.tfstate.*` to your `.gitignore`.
