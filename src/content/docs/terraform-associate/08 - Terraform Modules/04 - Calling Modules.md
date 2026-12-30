---
title: "04 - Calling Modules"
description: "Using the module block to build infrastructure from reusable pieces."
tags:
  - terraform
  - modules
---

Your services can use individual modules instead of repeating resources everywhere:

```mermaid
flowchart TB
  A[App 1] --> N[Network module]
  A --> D[Database module]
  B[App 2] --> N
  B --> C[Compute module]
  E[App 3] --> D
  E --> C
```

The `module` block lets you:

- **Reuse and organise** — call predefined modules, which makes infrastructure simpler to manage
- **Group resources** — into reusable components, such as a network or a database module
- **Split the infrastructure** — into smaller pieces that are easier to maintain and update
- **Deploy consistently** — modules are tested and versioned across your environments

```hcl
module "network" {
  source = "./modules/network"

  cidr = "10.0.0.0/16"
}

module "database" {
  source = "./modules/database"

  subnet_ids = module.network.private_subnet_ids
}
```
