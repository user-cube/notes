---
title: "09 - Output Block"
description: "Exposing information about the infrastructure Terraform manages."
tags:
  - terraform
  - hcl
  - configuration
  - outputs
---

Outputs give you programmatic access to information about the infrastructure you applied.

- **Critical information** — IPs, DNS names, IDs and so on
- **Modular integration** — outputs pass data between modules, which keeps configurations reusable
- **Efficiency** — you get the information automatically instead of searching for it in a console

---

## Example

```hcl
output "instance_public_ip" {
  description = "Public IP of the server"
  value       = aws_instance.web.public_ip
}

output "website_dns" {
  description = "Website DNS record"
  value       = aws_lb.web_app.dns_name
}

output "website_url" {
  value = "https://${aws_lb.web_app.dns_name}"
}
```

Outputs are printed in the CLI as soon as the apply finishes:

```
Apply complete! Resources: 3 added, 0 changed, 0 destroyed.

Outputs:

instance_public_ip = "203.0.113.10"
website_dns = "web-app-123456.us-east-1.elb.amazonaws.com"
website_url = "https://web-app-123456.us-east-1.elb.amazonaws.com"
```

---

## Good to Know

- Outputs are **stored in the state file**, so you can read them later with `terraform output`, without applying again
- Mark an output as `sensitive = true` to keep its value from being printed in the CLI. See [[02 - Protecting Secrets in Your Configuration]]
