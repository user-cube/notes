---
title: "08 - Assigning Values to Variables"
description: "The ways to set a variable's value, and which one wins."
tags:
  - terraform
  - hcl
  - configuration
  - variables
---

There are several ways to give a variable its value.

## Defaults

The value set in the `variable` block itself. It applies unless something overrides it, and it has the **lowest** priority.

> [!warning] No sensitive data in defaults
> Defaults live in your code, so never put secrets there.

## Environment Variables

Terraform automatically picks up environment variables named `TF_VAR_<variable_name>`:

```bash
export TF_VAR_region="us-east-1"
```

## `.tfvars` Files

A configuration file of `key = value` pairs, where you keep the values of your variables.

- Terraform automatically loads `terraform.tfvars` and any `*.auto.tfvars` file in the working directory
- Any other file has to be passed explicitly with `-var-file`
- It is normal to have several `.tfvars` files in the same directory, for example one per environment
- They can contain comments
- They are usually excluded from git, although teams often commit them when they hold no sensitive information

```bash
terraform apply -var-file="prod.tfvars"
```

## Command-Line Flags

Passed directly when running a command. They have the **highest** priority.

```bash
terraform apply -var="region=us-east-1"
```

These values are temporary and not stored in any file, so this method is not recommended for production.

---

## Order of Precedence

From highest to lowest:

| Priority | Source |
|:---:|---|
| 1 | Command-line flags (`-var` and `-var-file`) |
| 2 | `*.auto.tfvars` files |
| 3 | `terraform.tfvars` |
| 4 | Environment variables (`TF_VAR_`) |
| 5 | `default` in the variable block |
