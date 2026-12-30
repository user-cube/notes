---
title: "02 - Parent and Child Modules"
description: "How a root module calls a child module, with a worked example."
tags:
  - terraform
  - modules
---

Every module follows the same approach:

- **Parent module** (the **root module**, at the top level) — the configuration that calls other modules and passes values to them
- **Child module** — the reusable piece of infrastructure being called

```mermaid
flowchart LR
  A[Root module] -->|input variables| B[Child module]
  B -->|outputs| A
```

A module can come from a registry, from a repository or from a local folder.

---

## Parent Module

```hcl
module "vpc" {                             # calls the child module
  source = "terraform-aws-modules/vpc/aws" # where the child module lives

  # Values passed to the child module's variables
  name = "my-vpc"
  cidr = var.cidr_block

  azs             = ["eu-west-1a", "eu-west-1b", "eu-west-1c"]
  private_subnets = ["10.0.1.0/24", "10.0.2.0/24", "10.0.3.0/24"]
  public_subnets  = ["10.0.101.0/24", "10.0.102.0/24", "10.0.103.0/24"]

  enable_nat_gateway = true
  enable_vpn_gateway = true

  tags = {
    Terraform   = "true"
    Environment = "dev"
  }
}

variable "cidr_block" {
  type    = string
  default = "10.0.0.0/16"
}

output "vpc_id" {
  value = module.vpc.vpc_id
}
```

---

## Child Module

A simplified version of what the child module could look like.

**`variables.tf`** — the inputs the module accepts, which is what makes it configurable:

```hcl
variable "cidr" {
  type    = string
  default = "10.0.0.0/16"
}

variable "name" {
  type    = string
  default = ""
}
```

**`main.tf`** — most of the resources the module creates:

```hcl
resource "aws_vpc" "vpc" {
  cidr_block = var.cidr

  tags = {
    Name = var.name
  }
}
```

**`outputs.tf`** — the values the module exposes to its parent:

```hcl
output "vpc_id" {
  value = aws_vpc.vpc.id
}
```
