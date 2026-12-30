---
title: "05 - Recovering from Lost State"
description: "What to do when the state file is gone."
tags:
  - terraform
  - state
  - troubleshooting
---

Without the state file, Terraform has no idea which infrastructure already exists. The next `terraform plan` will try to create everything again, along with a new state file.

To recover:

1. **Restore a previous version.** If the bucket that holds the state has versioning enabled, go back to a version you still have
2. **Import what is missing.** If that is not enough and there are still differences, use the `import` block or the `terraform import` command to bring the existing resources back into the state

```hcl
import {
  to = aws_instance.web
  id = "i-0123456789abcdef0"
}
```

> [!tip] Prevention
> Enable versioning on the bucket that stores your state **before** you need it.
