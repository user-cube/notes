---
title: "01 - Introduction to Terraform State"
description: "What the state is, what it stores and why Terraform needs it."
tags:
  - terraform
  - state
---

Terraform state works like a detailed inventory of everything Terraform manages. It is a database that maps your configuration to real-world resources.

> [!important] No state, no Terraform
> Terraform cannot work without state. Before making any change, the first thing it does is read the state.

- **Only resources in the state are managed by Terraform.** If something is not in the state, Terraform does not manage it
- **Dependencies** are tracked in the state too, which helps Terraform run operations in the right order
- **Remote state** lets teams collaborate, because everyone works against the same state

```mermaid
flowchart LR
  A[Configuration<br/>.tf files] <--> B[State<br/>terraform.tfstate]
  B <--> C[Real infrastructure]
```

---

## What It Contains

Besides the resources and their attributes, the state holds metadata Terraform uses internally, such as dependencies between resources and the provider each one uses. That metadata lets Terraform work out the order of operations.

---

## Where It Lives

By default, the state is stored in the directory where your configuration is, in a file called `terraform.tfstate`.

Terraform also **locks** the state by default while it runs, so that two people cannot change it at the same time.

Instead of a local file, the state can be stored remotely and shared with the team. See [[02 - Remote State Configuration]].
