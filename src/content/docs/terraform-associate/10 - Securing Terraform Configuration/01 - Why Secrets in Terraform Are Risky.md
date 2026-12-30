---
title: "01 - Why Secrets in Terraform Are Risky"
description: "All the places where a secret can end up exposed."
tags:
  - terraform
  - security
  - secrets
---

Terraform state holds a representation of everything Terraform manages, with every attribute. That **includes secrets**, and they can be exposed in several places.

- Secrets are stored in the state file as **plaintext**
- In shared projects the state is in a remote backend, which many people may be able to read
- Logs and outputs are captured too

With several points of exposure, you need several layers of protection. The first step is knowing where secrets show up.

---

## Where Sensitive Data Can End Up

| Place | How it gets there |
|---|---|
| **State file** | Stored in plaintext |
| **Logs and console output** | `terraform plan` and `terraform output`, provider error messages, CI/CD build logs |
| **Version control** | A committed `.tfvars` file, or values hardcoded in `.tf` files |
| **Plan files** | Saved plans contain the proposed changes with their values, and are often stored as CI/CD artifacts |

> [!danger] Git never forgets
> Once a secret has been committed, it stays in the history. Deleting it in a later commit is not enough: rotate the secret.
