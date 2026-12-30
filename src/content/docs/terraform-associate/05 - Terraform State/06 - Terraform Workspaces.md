---
title: "06 - Terraform Workspaces"
description: "Managing several environments with CLI workspaces."
tags:
  - terraform
  - state
  - workspaces
  - cli
---

How do you manage several environments with Terraform?

- **Several folders** — one folder per environment. This duplicates code
- **Workspaces** — one working directory, where each environment has its own isolated state file. No duplication, and nothing to keep in sync

A workspace is essentially a container for a separate state. Every project has a workspace called `default`, even if you never created one.

The code and the backend stay the same; only the state is split. Because the states are isolated, a change in `dev` does not affect `prd`.

---

## Directory Structure

With local state, additional workspaces are stored in `terraform.tfstate.d`, which is created automatically:

```plaintext
.
├── terraform.tfstate          # default workspace
└── terraform.tfstate.d/
    ├── dev/
    │   └── terraform.tfstate
    ├── qa/
    │   └── terraform.tfstate
    └── prd/
        └── terraform.tfstate
```

The state of the `default` workspace stays in the root directory.

---

## Commands

| Command | What it does |
|---|---|
| `terraform workspace list` | Lists all workspaces |
| `terraform workspace new <name>` | Creates a workspace and switches to it |
| `terraform workspace select <name>` | Switches to another workspace |
| `terraform workspace show` | Shows the current workspace |
| `terraform workspace delete <name>` | Deletes a workspace |

> [!warning] What you cannot delete
> - The `default` workspace
> - The workspace you are currently in. Select another one first

---

## Two Kinds of Workspaces

Don't confuse these:

- **CLI workspaces** — the ones described above
- **HCP Terraform workspaces** — full working environments, each with its own configuration, variables, state and run history. They can be connected to different repositories and are managed through HCP Terraform. See [[03 - HCP Terraform Workspaces]]
