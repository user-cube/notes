---
title: "01 - Explicit Dependencies"
description: "Implicit vs explicit dependencies, and when to use depends_on."
tags:
  - terraform
  - meta-arguments
  - dependencies
---

Terraform works out most of the order by itself. When it cannot, the `depends_on` meta-argument lets you state it.

| Type | How it happens |
|---|---|
| **Implicit** | A resource references an attribute of another one, such as `aws_instance.web.id`. Terraform knows it must create `aws_instance.web` first |
| **Explicit** | You need a specific order, but there is no reference between the resources. You add `depends_on` by hand |

Explicit dependencies are useful to:

- Cover cases where Terraform cannot detect the dependency by itself
- Make sure resources that must exist first are created first
- Prevent race conditions when Terraform creates resources in parallel, which is more common in complex projects

---

## Implicit Dependency

```hcl
resource "aws_security_group" "web" {
  name = "web-sg"
}

resource "aws_instance" "app" {
  ami                    = "ami-123456"
  instance_type          = "t2.micro"
  vpc_security_group_ids = [aws_security_group.web.id]
}
```

The reference to `aws_security_group.web.id` is enough: the security group is created first.

---

## Explicit Dependency

Here there is a database and an application server, with no reference between them:

```hcl
resource "aws_db_instance" "db" {
  identifier          = "mydb"
  engine              = "mysql"
  instance_class      = "db.t3.micro"
  allocated_storage   = 20
  username            = "admin"
  password            = var.db_password
  skip_final_snapshot = true
}

resource "aws_instance" "app_server" {
  ami           = "ami-0123456789abcdef0"
  instance_type = "t2.micro"
}
```

Terraform creates both at the same time. That is a problem if the application needs the database to start: it will fail to connect. Make the dependency explicit:

```hcl
resource "aws_instance" "app_server" {
  ami           = "ami-0123456789abcdef0"
  instance_type = "t2.micro"

  depends_on = [aws_db_instance.db]
}
```

Now the database is created first, and the application server only after that.

> [!tip] Prefer implicit dependencies
> Use `depends_on` only when there is no attribute you can reference.
