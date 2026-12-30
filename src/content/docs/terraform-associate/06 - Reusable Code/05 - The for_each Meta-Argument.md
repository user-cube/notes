---
title: "05 - The for_each Meta-Argument"
description: "Creating several resources that differ from each other."
tags:
  - terraform
  - hcl
  - meta-arguments
---

`for_each` is a more flexible alternative to `count`.

- Loops over a **map** or a **set** instead of a number
- Each instance gets a key and a value you can reference, instead of an index
- Ideal when each resource has its own name, tags or settings

```hcl
variable "vms" {
  type = map(string)
  default = {
    "vm1" = "Standard_D2s_v3"
    "vm2" = "Standard_D4s_v3"
    "vm3" = "Standard_B2ms"
  }
}

resource "azurerm_virtual_machine" "example" {
  for_each            = var.vms
  name                = each.key
  location            = "East US"
  resource_group_name = "my-resource-group"
  vm_size             = each.value

  os_profile {
    computer_name  = each.key
    admin_username = "adminuser"
  }

  # ...
}
```

This creates:

```hcl
azurerm_virtual_machine.example["vm1"]
azurerm_virtual_machine.example["vm2"]
azurerm_virtual_machine.example["vm3"]
```

Because each instance is identified by its key, removing `vm2` affects only `vm2`.

---

## `count` vs `for_each`

| | `count` | `for_each` |
|---|---|---|
| **Takes** | A number | A map or a set |
| **Identified by** | Index | Key |
| **Inside the block** | `count.index` | `each.key`, `each.value` |
| **Best for** | Identical resources | Resources with unique settings |
