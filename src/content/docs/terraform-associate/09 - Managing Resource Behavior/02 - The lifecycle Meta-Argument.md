---
title: "02 - The lifecycle Meta-Argument"
description: "Changing how Terraform creates, updates and destroys a resource."
tags:
  - terraform
  - meta-arguments
  - lifecycle
---

The `lifecycle` meta-argument changes how Terraform treats a resource during the workflow. You can use it to protect resources, avoid changes, or customise how a resource is created, updated and destroyed.

It is a block inside the resource:

```hcl
resource "azurerm_resource_group" "example" {
  name     = "my-resource-group"
  location = "East US"

  lifecycle {
    prevent_destroy = true
  }
}
```

| Option | What it does |
|---|---|
| `create_before_destroy` | Creates the replacement before destroying the old resource |
| `prevent_destroy` | Blocks plans that would destroy the resource |
| `ignore_changes` | Ignores changes to specific attributes |
| `replace_triggered_by` | Replaces the resource when something else changes |
| `precondition` / `postcondition` | Validates conditions before and after the operation |

---

## `create_before_destroy`

Terraform creates the new resource first and only then destroys the old one. Essential for zero-downtime updates when a resource has to be replaced.

```hcl
resource "aws_instance" "web" {
  ami           = "ami-12345"
  instance_type = "t2.micro"

  lifecycle {
    create_before_destroy = true
  }
}
```

## `prevent_destroy`

Stops Terraform from destroying a resource. It protects important infrastructure, such as databases, from accidental deletion.

```hcl
resource "aws_db_instance" "prod" {
  identifier = "production-db"
  # ...

  lifecycle {
    prevent_destroy = true
  }
}
```

> [!warning] Not permanent
> The resource is not indestructible. Remove the setting, or the whole resource block, and Terraform can destroy it.

## `ignore_changes`

Tells Terraform to ignore changes to specific attributes. Ideal when an external system modifies the resource outside Terraform.

```hcl
resource "aws_instance" "app" {
  ami           = "ami-12345"
  instance_type = "t2.micro"

  tags = {
    Name = "app-server"
  }

  lifecycle {
    ignore_changes = [tags]
  }
}
```

## `replace_triggered_by`

Forces a resource to be replaced when another resource, or one of its attributes, changes. Useful for dependencies that would not trigger a replacement by themselves.

```hcl
resource "aws_instance" "web" {
  ami           = "ami-12345"
  instance_type = "t2.micro"

  lifecycle {
    replace_triggered_by = [
      aws_security_group.web.id
    ]
  }
}
```

## `precondition` and `postcondition`

Validate conditions before and after an operation, for more advanced checks in complex deployments.

```hcl
resource "azurerm_virtual_machine" "web" {
  name     = "web-vm"
  location = var.location
  vm_size  = var.vm_size
  # ...

  lifecycle {
    precondition {
      condition     = var.vm_size != "Basic_A0"
      error_message = "Basic_A0 is deprecated."
    }
  }
}
```

- `precondition` is evaluated **before** Terraform acts on the resource
- `postcondition` is evaluated **after**

See [[03 - Validating Your Configuration]] for more examples.
