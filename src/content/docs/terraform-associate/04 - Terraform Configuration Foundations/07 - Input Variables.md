---
title: "07 - Input Variables"
description: "Declaring input variables, their arguments and types."
tags:
  - terraform
  - hcl
  - configuration
  - variables
---

Input variables keep hardcoded values out of your code, so the same code can be reused across environments and teams without duplication. Each team or environment only manages its own set of values.

- **Dynamic inputs** — the same code adapts to different situations
- **Central management** — many resources can reference the same variable, so you change the value in one place
- **Reusability** — no hardcoded values to hunt down

---

## Syntax

```hcl
variable "name" {
  description = "description"
  type        = string
  default     = "default-value"
}
```

The block starts with the `variable` keyword, followed by the name. All arguments are optional:

| Argument | Purpose |
|---|---|
| `description` | Explains what the variable is for. Especially useful when you come back to a codebase after a while |
| `type` | Forces the value to be of the expected type, so Terraform can catch mistakes before anything is applied |
| `default` | Fallback value, used only when no other value is provided anywhere |

> [!info] No type declared
> If you leave `type` out, the variable accepts a value of any type.

## Example

```hcl
variable "networks" {
  description = "List of networks"
  type        = list(string)

  default = [
    "10.0.8.0/24",
    "10.0.9.0/24"
  ]
}
```

---

## Variable Types

### Primitive

- `string`
- `bool`
- `number`

### Complex

| Type | Written as | Notes |
|---|---|---|
| `list` | `[]` | Ordered, and the index starts at 0 |
| `map` | `{}` | Values are accessed by key instead of by index |
| `set` | `[]` | No duplicate values. Not ordered, so it must be converted to a list before you can access an element by index |

---

## Referencing

Use `var.<variable_name>`:

```hcl
var.networks      # the whole list
var.networks[0]   # the first element
```
