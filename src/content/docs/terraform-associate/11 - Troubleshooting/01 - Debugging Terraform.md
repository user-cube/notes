---
title: "01 - Debugging Terraform"
description: "Log levels, core and provider logs, and writing logs to a file."
tags:
  - terraform
  - troubleshooting
  - logging
---

Sometimes you need more detail to:

- Investigate unexpected behaviour in a provider
- Prepare a bug report for HashiCorp or a provider team
- Understand exactly what Terraform is doing under the hood

Logging is enabled with environment variables:

```bash
export TF_LOG=TRACE

terraform plan
```

---

## Log Levels

From most to least verbose:

| Level | What it shows |
|---|---|
| `TRACE` | Everything. Use it for bug reports and complex debugging |
| `DEBUG` | Very detailed, but much less than `TRACE` |
| `INFO` | What Terraform is doing, at a high level |
| `WARN` | Warnings that could become problems later, but are not errors yet |
| `ERROR` | Only the errors |

There is also `JSON`, which logs at the `TRACE` level in JSON format.

---

## Core and Provider Logs

You can set the level separately for each part. Both accept the same values as `TF_LOG`:

| Variable | Logs | Useful for |
|---|---|---|
| `TF_LOG_CORE` | What Terraform itself is doing | The Terraform core team |
| `TF_LOG_PROVIDER` | What the providers are doing | Reporting bugs to the provider team |

---

## Writing Logs to a File

By default, logs go to your terminal. Use `TF_LOG_PATH` to send them to a file:

```bash
export TF_LOG=DEBUG
export TF_LOG_PATH="terraform.log"

terraform apply
```

- It needs one of `TF_LOG`, `TF_LOG_CORE` or `TF_LOG_PROVIDER` to be set
- Terraform creates the file if it does not exist
- Logs are **appended**, so you can follow the whole plan and apply
- The file can get large. Use one per operation, or clean up between sessions

> [!warning] Check before sharing
> Detailed logs can contain sensitive data. Review them before attaching them to a bug report.
