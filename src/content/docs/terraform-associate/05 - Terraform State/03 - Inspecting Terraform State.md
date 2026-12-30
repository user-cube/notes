---
title: "03 - Inspecting Terraform State"
description: "Reading the state with the CLI, and the legacy state commands."
tags:
  - terraform
  - state
  - cli
---

The Terraform CLI lets you inspect the state. The commands that matter most for the exam are:

- `terraform state list` — lists every resource in the state
- `terraform show` — shows the state, or the details of a plan

Others exist, but the exam focuses on them less:

- `terraform state mv` — moves a resource
- `terraform state rm` — removes a resource from the state
- `terraform state pull` — reads the state from the backend and prints it
- `terraform state push` — uploads a local state file to the configured backend

---

## `terraform state list`

Gives you an inventory of everything Terraform manages, much like `ls` in Linux. It helps you check whether a resource is in the state, and it is a good starting point for troubleshooting.

```bash
terraform state list
```

```
aws_instance.web
aws_security_group.web
aws_vpc.main
```

It returns only the resource **addresses**: no values or attributes.

---

## `terraform show`

Shows what is inside the state. Use it to:

- See all the attributes of your resources
- Review planned changes in detail, by running it against a saved plan file
- Inspect computed values and metadata
- Understand the current state of your infrastructure

```bash
terraform show          # everything in the state
terraform show tfplan   # a saved plan
```

To see a single resource, use `terraform state show` with its address:

```bash
terraform state show aws_instance.web
```

> [!tip] Usual flow
> Run `terraform state list` to find the address, then `terraform state show <address>` to look into it.

---

## Legacy State Commands

`mv` and `rm` are not deprecated, but they are the old way of changing the state. Today the recommended way is to use configuration blocks:

| Command | Replaced by |
|---|---|
| `terraform state mv` | `moved` block |
| `terraform state rm` | `removed` block |

Blocks can be reviewed and run automatically in CI/CD pipelines or with tools such as Atlantis. See [[01 - Refactoring Terraform State]].

> [!tip] For the exam
> Know that the legacy commands exist, but expect to see the `moved` and `removed` blocks instead.
