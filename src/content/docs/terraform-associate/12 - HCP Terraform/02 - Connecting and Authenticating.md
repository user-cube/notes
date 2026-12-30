---
title: "02 - Connecting and Authenticating"
description: "The cloud block, terraform login and the types of tokens."
tags:
  - terraform
  - hcp-terraform
  - authentication
---

To connect your local Terraform to HCP Terraform, add a `cloud` block:

```hcl
terraform {
  cloud {
    organization = "my-org"
    hostname     = "app.terraform.io"

    workspaces {
      project = "networking-development"

      tags = {
        layer  = "networking"
        source = "cli"
      }
    }
  }
}
```

The `workspaces` block defines which workspaces you are targeting:

- `name` — one specific workspace
- `project` — workspaces in a project
- `tags` — workspaces with matching tags. If several match, Terraform asks which one you want to use

> [!important] `cloud` or `backend`, never both
> They are mutually exclusive. If you use both, Terraform returns an error.

> [!info] The old way
> There used to be a `remote` backend for this. The `cloud` block is the modern replacement.

---

## Logging In

```bash
terraform login
```

Terraform opens your browser to create an API token, and tells you which file it will be stored in. Once you confirm, the token is saved in **plain text** in that file, by default `~/.terraform.d/credentials.tfrc.json`.

After changing the `cloud` block, run `terraform init`.

---

## Types of Tokens

| Token | Used for | Notes |
|---|---|---|
| **User** | Your own work | Same permissions as your account. The only type that can access several organisations. This is what `terraform login` uses |
| **Team** | Automation, such as CI/CD pipelines | Can run plans and applies |
| **Organization** | Managing teams, members and workspaces | Cannot run plans or applies |
| **Audit** | Reading the audit trail API | Read-only |

---

## Without `terraform login`

In non-interactive environments, such as CI/CD pipelines, set the token as an environment variable:

```bash
export TF_TOKEN_app_terraform_io="<token>"
```

The name is `TF_TOKEN_` followed by the hostname, with the dots replaced by underscores.
