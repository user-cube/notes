---
title: "07 - Working with HashiCorp Vault"
description: "Short-lived credentials generated on demand."
tags:
  - terraform
  - security
  - secrets
  - vault
---

## The Problem with Static Credentials

- Every Terraform user has their own, and they are **long-lived**
- They are stored locally on people's machines
- They are hard to rotate, revoke and audit
- They increase the attack surface, because they tend to have high privileges

What if credentials were short-lived and generated on demand?

---

## Dynamic Credentials

```mermaid
sequenceDiagram
  participant T as Terraform
  participant V as Vault
  participant A as AWS
  T->>V: Authenticate and request credentials
  V->>A: Create temporary credentials
  A-->>V: Credentials
  V-->>T: Credentials with a TTL
  T->>A: Provision infrastructure
  Note over V,A: TTL expires, credentials are revoked
```

- Generated for each Terraform run
- Short-lived, with a TTL you can configure. When it ends, the credentials are revoked
- Limited in scope

## Example

```hcl
provider "vault" {
  address = "https://vault.example.com:8200"

  # identity-based authentication goes here
}

ephemeral "vault_aws_access_credentials" "creds" {
  mount  = "aws"
  role   = "terraform"
  type   = "creds"
  region = "us-east-1"
}

provider "aws" {
  region     = "us-east-1"
  access_key = ephemeral.vault_aws_access_credentials.creds.access_key
  secret_key = ephemeral.vault_aws_access_credentials.creds.secret_key
}

resource "aws_instance" "main" {
  # provisioned with temporary credentials
}
```

Because this uses an ephemeral resource, the credentials are never written to the state.

---

## Why Use This Pattern?

- **Central secret management** — one place to manage credentials, and long-lived ones become easy to rotate
- **Smaller attack surface** — credentials expire by themselves, so a leaked one is only valid for minutes
- **Nothing stored locally** — developers never handle AWS credentials, so there is nothing to redistribute

> [!tip] For the exam
> Understand the concept. You do not need to know in detail how to configure this integration.
