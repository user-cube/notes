---
title: "06 - Data Block"
description: "Reading information about infrastructure that Terraform does not manage."
tags:
  - terraform
  - hcl
  - configuration
---

A data block **reads** information instead of creating it. Not everything has to be created with Terraform: sometimes you only need details about something that already exists outside your configuration.

For example, suppose a VPC was created outside Terraform, but the new components you are writing need its ID. A data block fetches it for you.

- Data blocks never create, modify or destroy anything
- They are useful when your resources depend on properties of things that already exist, so you don't have to pass those values in as parameters
- They avoid hardcoded values: Terraform looks the values up dynamically, even though it does not manage the object

---

## Syntax

```hcl
data "<resource_type>" "<name>" {
  # arguments that narrow down the search
}
```

Every data block starts with the `data` keyword, followed by the resource type and the name you want to give it. The arguments act as filters for the lookup.

## Example

```hcl
data "aws_vpc" "prd" {
  filter {
    name   = "tag:Name"
    values = ["prd-vpc"]
  }
}

resource "aws_subnet" "pub" {
  vpc_id     = data.aws_vpc.prd.id
  cidr_block = "10.0.8.0/24"
}
```

The subnet gets the VPC ID from the lookup instead of a hardcoded value.

---

## Referencing

The pattern is always:

```hcl
data.<type>.<name>.<attribute>
```

The available filters and attributes are listed in the provider documentation, on the page of each data source.
