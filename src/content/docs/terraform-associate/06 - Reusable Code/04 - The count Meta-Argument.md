---
title: "04 - The count Meta-Argument"
description: "Creating several identical resources from one block."
tags:
  - terraform
  - hcl
  - meta-arguments
---

`count` sets how many instances of a resource to create.

- Creates several identical resources from a single block
- Gives each instance an index, starting at 0
- Works best when the resources are the same and a variable controls how many there are
- Instances are referenced as `<type>.<name>[<index>]`

```hcl
variable "vm_count" {
  type    = number
  default = 3
}

resource "azurerm_virtual_machine" "example" {
  count               = var.vm_count
  name                = "vm-${count.index}"
  location            = "East US"
  resource_group_name = "my-resource-group"
  vm_size             = "Standard_D2s_v3"

  os_profile {
    computer_name  = "vm-${count.index}"
    admin_username = "adminuser"
  }

  # ...
}
```

This creates:

```hcl
azurerm_virtual_machine.example[0]
azurerm_virtual_machine.example[1]
azurerm_virtual_machine.example[2]
```

---

## The Limitation

`count` is based on the index. When you build resources from a list and remove an item from the **middle**, every item after it shifts by one, and Terraform may recreate resources you never meant to touch.

When the instances are not interchangeable, prefer [[05 - The for_each Meta-Argument|for_each]].
