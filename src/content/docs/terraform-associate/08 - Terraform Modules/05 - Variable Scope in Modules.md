---
title: "05 - Variable Scope in Modules"
description: "Why variables and outputs must be passed explicitly between modules."
tags:
  - terraform
  - modules
  - variables
---

The parent and the child module each have their own variables. They may look similar, or even share the same name, but they do not have to: each module defines its own independently.

Variables are **scoped** to the module that declares them, so every value has to be passed explicitly.

## Passing Values In

To send information from the root module to a child module, set it in the `module` block. The arguments it accepts are the variables declared **inside the child module**.

```hcl
# root module
variable "vpc_cidr" {
  type    = string
  default = "10.0.0.0/16"
}

module "network" {
  source = "./modules/network"

  cidr = var.vpc_cidr # child variable = root variable
}
```

```hcl
# modules/network/variables.tf
variable "cidr" {
  type = string
}
```

## Getting Values Out

Outputs are scoped to the module too. Define the output in the child module:

```hcl
# modules/network/outputs.tf
output "vpc_id" {
  value = aws_vpc.main.id
}
```

Then read it from the root module with `module.<name>.<output>`:

```hcl
module.network.vpc_id
```
