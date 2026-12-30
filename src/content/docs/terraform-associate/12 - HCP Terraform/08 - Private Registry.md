---
title: "08 - Private Registry"
description: "Sharing modules and providers inside an organization."
tags:
  - terraform
  - hcp-terraform
  - modules
  - registry
---

The private registry lets you share modules and providers privately. Unlike the public Terraform Registry, only members of your organization can use them.

- **Version controlled** — semantic versioning and version constraints, just like the public registry
- **Standardised** — what you publish has been tested and is built from compliant components

---

## What It Contains

- **Private modules**
- **Private providers**
- **Curated public modules and providers** — you can add public ones to your organization's registry. HCP Terraform creates a pointer to them, which tells your teams that they have been reviewed and approved

---

## Publishing a Module

1. **Add the module to a VCS repository.** Follow the standard module structure Terraform expects
2. **Connect the repository to HCP Terraform.** Whenever you push a new version tag, the registry picks it up
3. **Use it.** Members can search for the module and reference it in their configuration

---

## Using a Module

The source follows this format:

```
app.terraform.io/<ORGANIZATION>/<MODULE>/<PROVIDER>
```

```hcl
module "webapp" {
  source  = "app.terraform.io/my-org/webapp/google"
  version = "1.0.0"

  name   = var.name
  prefix = var.prefix
}
```

> [!info] Permissions
> Everyone in the organization can see and use the modules. Publishing requires the **Manage Private Registry** permission.
