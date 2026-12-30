---
title: "02 - Dynamic Values"
description: "Replacing static values with interpolation, variables, locals and data sources."
tags:
  - terraform
  - hcl
  - interpolation
---

Dynamic code avoids static values. Instead, it relies on interpolation, meta-arguments, functions, local values and similar tools to adapt as needs change.

## Static Code

```hcl
resource "aws_instance" "example" {
  ami           = "ami-12345678"
  instance_type = "t2.micro"
}

resource "aws_vpc" "example" {
  cidr_block = "10.0.0.0/16"

  tags = {
    Name = "hardcoded-vpc"
  }
}

resource "github_repository" "example" {
  name        = "my-static-repo"
  description = "A static name"
  visibility  = "public"
}
```

## Dynamic Code

```hcl
resource "aws_instance" "example" {
  ami           = data.aws_ami.ubuntu.id
  instance_type = local.instance_type

  tags = {
    Name = "${var.app}-${local.env}-server"
  }
}

resource "aws_vpc" "example" {
  cidr_block = var.vpc_cidr

  tags = {
    Name = "vpc-${local.env}-${data.aws_region.current.name}-${var.network}"
  }
}
```

---

## Interpolation

The `${ }` sequence is called interpolation. Terraform evaluates the expression between the markers, converts the result to a string and inserts it.

```hcl
variable "name" {
  type    = string
  default = "Alex"
}

"Hello, ${var.name}!"   # "Hello, Alex!"
```

It works with data sources too:

```hcl
variable "environment" {
  type    = string
  default = "dev"
}

data "aws_region" "current" {}
data "aws_caller_identity" "current" {}

locals {
  server_name = "server-${data.aws_region.current.name}-${var.environment}"
  # "server-us-east-1-dev"

  bucket_name = "s3-${data.aws_caller_identity.current.account_id}-backups"
  # "s3-123456789012-backups"
}
```
