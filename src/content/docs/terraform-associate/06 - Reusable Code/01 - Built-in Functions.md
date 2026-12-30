---
title: "01 - Built-in Functions"
description: "Numeric, string, network and conversion functions."
tags:
  - terraform
  - hcl
  - functions
---

Terraform includes a set of functions that help in day-to-day code, such as `max`, `min`, `join`, `split`, `toset` and `tolist`.

They all share the same syntax:

```hcl
function_name(arg1, arg2)
```

> [!tip] Try them out
> Run `terraform console` to test functions interactively.

---

## Numeric Functions

Useful for:

- **Dynamic allocation** — adjusting CPU, memory or storage without hardcoded values
- **Automated calculations** — letting Terraform handle the arithmetic

```hcl
variable "number" {
  type    = number
  default = 15
}

max(10, 4, 7)            # 10
min(10, 4, 7)            # 4
max(10, 4, var.number)   # 15
```

---

## String Functions

Manipulate and transform text. They keep naming consistent and configurations easier to manage.

```hcl
join("-", ["prod", "web", "us-west-1"])   # "prod-web-us-west-1"

upper("example")                          # "EXAMPLE"
lower("HELLO")                            # "hello"

replace("123-abc", "abc", "xyz")          # "123-xyz"

base64encode("my-secret-data")            # "bXktc2VjcmV0LWRhdGE="
```

> [!warning] Base64 is not encryption
> Anyone can decode it. It does not protect a secret.

---

## Network Functions

Specialised functions for IP addresses and subnets.

- **Automate CIDR calculations** — a simple way to build subnet blocks and host addresses
- **Reduce manual errors** — no more working out IP ranges by hand
- **Scale the design** — easily create many subnets in large deployments

```hcl
resource "aws_vpc" "main" {
  cidr_block = "10.0.0.0/16"
}

resource "aws_subnet" "public" {
  vpc_id            = aws_vpc.main.id
  availability_zone = "us-east-1a"
  cidr_block        = cidrsubnet(aws_vpc.main.cidr_block, 3, 0) # 10.0.0.0/19
}

resource "aws_subnet" "private" {
  vpc_id            = aws_vpc.main.id
  availability_zone = "us-east-1b"
  cidr_block        = cidrsubnet(aws_vpc.main.cidr_block, 3, 1) # 10.0.32.0/19
}
```

In `cidrsubnet(prefix, newbits, netnum)`, `newbits` is how many bits to add to the prefix (`/16` + 3 = `/19`) and `netnum` is which of the resulting subnets you want.

---

## Conversion Functions

Convert data from one type to another.

- `toset` / `tolist` — convert to a set or a list
- `tomap` — converts an object to a map
- `tostring` — converts a value to a string

```hcl
variable "availability_zones" {
  type    = list(string)
  default = ["us-east-1a", "us-east-1a", "us-east-1b"]
}

locals {
  # toset removes the duplicate
  unique_zones = toset(var.availability_zones)
}

resource "aws_subnet" "private" {
  for_each = local.unique_zones

  vpc_id            = aws_vpc.main.id
  availability_zone = each.value
  cidr_block        = cidrsubnet(aws_vpc.main.cidr_block, 2, index(tolist(local.unique_zones), each.value))
}
```
