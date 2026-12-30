---
title: "03 - Module Versioning"
description: "Pinning the version of a module."
tags:
  - terraform
  - modules
  - versioning
---

Modules have their own versions, independent of the provider you use and of your main repository. They normally follow semantic versioning.

You do not always want the latest version of a module, so set the one you need:

```hcl
module "vpc" {
  source  = "terraform-aws-modules/vpc/aws"
  version = "5.12.0"
}
```

To update, change `version` and run `terraform init -upgrade`.

> [!info] Registry only
> The `version` argument works only for modules from a registry. For a git repository, choose the version with `?ref=` in the `source`.

The operators are the same as for providers. See [[10 - Terraform Block]].
