---
title: "02 - Authentication"
description: "How Kubernetes confirms who is making a request."
tags:
  - kubernetes
  - cka
  - security
---

Two kinds of accounts access a cluster:

| Account | For | Managed by |
|---|---|---|
| **User** | People: administrators and developers | Outside Kubernetes |
| **Service account** | Applications and other machines | Kubernetes |

Kubernetes does not manage users. There is no `kubectl create user` or `kubectl get users`. It does manage [[11 - Service Accounts|service accounts]], with `kubectl create serviceaccount`.

All access goes through the API server, which **authenticates the request first** and only then processes it.

## Methods

- **Static token file**: a file with the tokens of the users
- **Certificates**: the name of the user comes from the certificate. This is what kubeadm uses
- **Identity services**: external providers, such as LDAP through OIDC

## Static Token File

A CSV file, with the token, the name, the ID of the user and, if needed, the groups:

```text
<token>,user10,u0010,group1
<token>,user11,u0011,group2
```

The API server receives the path of the file:

```text
--token-auth-file=/path/to/user-token-details.csv
```

And the user sends the token in each request:

```bash
curl --cacert ca.crt https://<control-plane-ip>:6443/api/v1/pods \
  --header "Authorization: Bearer <token>"
```

`--cacert` checks that the server is the right one, before the token is sent.

> [!warning] Do not use `curl -k` with a token
> It turns off that check, so the token can end up on another server. Use it only in a lab, to find a problem.

> [!warning] Static tokens are not recommended
> The tokens are kept in plain text, do not expire, and the API server has to restart when the file changes. It is only good for learning. There was also a file with passwords, removed in version 1.19.
