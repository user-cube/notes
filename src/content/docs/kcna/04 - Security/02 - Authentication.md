---
title: 02 - Authentication
description: "How the API server identifies people and applications, and the authentication methods it supports."
---

**Authentication** answers the question *who is making this request?* The API server does it before anything else.

---

## Users and Service Accounts

| | Users | Service accounts |
|---|---|---|
| **Used by** | People | Applications |
| **Managed by Kubernetes** | No | Yes |
| **How they are created** | Outside the cluster | `kubectl create serviceaccount` |

Kubernetes has no object for users, so we cannot create or list them with `kubectl`. It trusts what the authentication method says about the name of the user and their groups.

For applications, see [[09 - Service Accounts]].

---

## Authentication Methods

| Method | How it works |
|---|---|
| **Client certificates** | The user name and groups come from a certificate signed by the cluster CA |
| **OpenID Connect (OIDC)** | Users log in with an external identity provider |
| **Webhook** | The API server asks an external service to check the token |
| **Service account tokens** | Tokens that Kubernetes issues for applications |
| **Static token file** | A file with a fixed list of tokens. Not recommended |

> [!note]
> Kubernetes does not connect directly to LDAP. The usual way is an OIDC provider that uses LDAP to check the users.

---

## Static Token File

It is a CSV file with the token, user name, user ID and, optionally, the groups:

```csv
<token-1>,dev-user,u0001,"developers"
<token-2>,ops-user,u0002,"operations,developers"
```

The API server reads it with the option `--token-auth-file`. The token is then sent in the request:

```bash
curl --cacert ca.crt https://<api-server>:6443/api/v1/pods \
  --header "Authorization: Bearer <token>"
```

> [!warning]
> This method is not recommended. The tokens are stored in plain text, do not expire, and changing them requires a restart of the API server.

> [!note]
> Older material also mentions a file with passwords (`--basic-auth-file`). It was removed in Kubernetes 1.19.

---

## Anonymous Requests

A request without credentials can be treated as the user `system:anonymous`, in the group `system:unauthenticated`. By default, this user can access very little, such as the version and health of the API server.

---

## Key Takeaways

- Kubernetes manages service accounts, but not users
- Users usually authenticate with certificates or an external provider
- Static tokens are simple, but not secure
