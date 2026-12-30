---
title: "03 - Validating Your Configuration"
description: "Variable validation, preconditions, postconditions and check blocks."
tags:
  - terraform
  - validation
  - lifecycle
---

Terraform has four kinds of validation. Together they work as layers of defence for your infrastructure.

| Order | Validation | When it runs | If it fails |
|:---:|---|---|---|
| 1 | Variable validation | During the plan | Stops with an error |
| 2 | Precondition | Before the resource is created or changed | Stops with an error |
| 3 | Postcondition | After the resource is created or changed | Stops with an error |
| 4 | Check | Last step of the plan or apply | Shows a **warning** and continues |

---

## Variable Validation

Makes sure variables have acceptable values before anything happens. If a check fails, Terraform shows your error message and stops.

```hcl
variable "variable_name" {
  type = string

  validation {
    condition     = <expression>
    error_message = "<message>"
  }
}
```

### Example

For compliance or data sovereignty reasons, your infrastructure may be allowed only in certain regions:

```hcl
variable "location" {
  type        = string
  description = "Azure region where resources will be deployed"

  validation {
    condition = contains([
      "eastus",
      "westus2",
      "centralus"
    ], var.location)
    error_message = "Location must be one of the approved US regions: eastus, westus2 or centralus."
  }
}
```

A variable can have several `validation` blocks, one for each condition:

```hcl
variable "bucket_name" {
  type = string

  validation {
    condition     = length(var.bucket_name) >= 3 && length(var.bucket_name) <= 63
    error_message = "The bucket name must have between 3 and 63 characters."
  }

  validation {
    condition     = lower(var.bucket_name) == var.bucket_name
    error_message = "The bucket name must be lowercase."
  }
}
```

---

## Preconditions and Postconditions

- **Preconditions** check something **before** Terraform creates the resource, so you catch incompatibilities early
- **Postconditions** check something **after** the resource is created, for example that an instance really did get a private DNS name

Both live inside the `lifecycle` block. The main difference is when they run.

```hcl
resource "<type>" "<name>" {
  lifecycle {
    precondition {
      condition     = <expression>
      error_message = "<message>"
    }

    postcondition {
      condition     = <expression>
      error_message = "<message>"
    }
  }
}
```

### Precondition example

```hcl
resource "azurerm_linux_web_app" "webapp" {
  name                = var.app_service_name
  location            = var.location
  resource_group_name = var.resource_group_name
  service_plan_id     = azurerm_service_plan.plan.id

  site_config {}

  lifecycle {
    precondition {
      condition     = contains(data.azurerm_subnet.app_subnet.service_endpoints, "Microsoft.Web")
      error_message = "The subnet must have the Microsoft.Web service endpoint enabled before deploying the app."
    }
  }
}
```

If the condition is not met, Terraform stops immediately and shows the message.

### Postcondition example

```hcl
resource "google_compute_instance" "web_server" {
  name         = var.instance_name
  machine_type = var.machine_type
  zone         = var.zone

  boot_disk {
    initialize_params {
      image = var.boot_image
    }
  }

  network_interface {
    network = "default"
    access_config {}
  }

  lifecycle {
    postcondition {
      condition     = self.network_interface[0].access_config[0].nat_ip != ""
      error_message = "The instance must have a public IP address. Check your network configuration."
    }
  }
}
```

> [!info] `self`
> In a postcondition, use `self` to access the attributes of the resource after it is created.

---

## Check Blocks

Checks validate the infrastructure as a whole, **without blocking** operations. They can look at resources, variables, data sources and outputs.

- They run as the last step of a plan or apply
- When a check fails, Terraform reports it and carries on
- They are top-level blocks: they are not nested inside a resource, a data source or any other block

```hcl
check "web_health" {
  data "http" "web_health_endpoint" {
    url = "https://www.example.com/health"
  }

  assert {
    condition     = data.http.web_health_endpoint.status_code == 200
    error_message = "The health endpoint returned ${data.http.web_health_endpoint.status_code}. Expected 200."
  }
}
```

> [!info] Continuous validation
> Terraform evaluates checks only when you run it. HCP Terraform can evaluate them continuously. See [[10 - Additional HCP Terraform Features]].

---

## Which One Do I Need?

| I want to... | Use |
|---|---|
| Validate what the user typed in | Variable validation |
| Confirm an assumption before creating a resource | Precondition |
| Confirm the result after creating a resource | Postcondition |
| Watch the health of the infrastructure without blocking anything | Check |
