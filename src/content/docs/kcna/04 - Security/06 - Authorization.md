---
title: 06 - Authorization
description: "The authorization modes of the API server, and how it decides when several are active."
---

**Authorization** answers the question *what can this user do?* It happens after [[02 - Authentication]].

---

## Authorization Modes

| Mode | How it decides |
|---|---|
| `Node` | Specific rules for the kubelets |
| `RBAC` | Permissions given to roles, which are assigned to users |
| `ABAC` | Policies in a file, based on attributes |
| `Webhook` | Asks an external service |
| `AlwaysAllow` | Allows everything |
| `AlwaysDeny` | Denies everything. Only for tests |

---

## Node

Each kubelet needs to read information from the API server, such as the pods of its node, and send back their status.

This mode handles requests from users called `system:node:<node-name>` in the group `system:nodes`. A kubelet can, for example, read the Secrets used by the pods on its own node, but not the others.

---

## ABAC

**Attribute-Based Access Control** links users directly to permissions, in a file with one policy per line:

```json
{"apiVersion": "abac.authorization.kubernetes.io/v1beta1", "kind": "Policy", "spec": {"user": "dev-user", "namespace": "dev", "resource": "pods", "apiGroup": "*", "readonly": true}}
```

Each change means editing the file and restarting the API server. This makes it hard to maintain, so RBAC is normally used instead.

---

## RBAC

**Role-Based Access Control** separates the permissions from the users:

```
Permissions  →  Role  →  Users
```

If we change the role, all its users get the new permissions, with no restart. See [[07 - Role-Based Access Control]].

---

## Webhook

The API server asks an external tool to decide, such as **Open Policy Agent**.

---

## Configure the Modes

They are set in the API server, in the order we want:

```
kube-apiserver --authorization-mode=Node,RBAC
```

> [!warning]
> If no mode is defined, the API server uses `AlwaysAllow`. Tools such as kubeadm set `Node,RBAC`.

### Several Modes

The API server asks each mode, in order. Each one can give three answers:

| Answer | What happens |
|---|---|
| **Allow** | The request is allowed, and the other modes are not checked |
| **Deny** | The request is denied, and the other modes are not checked |
| **No opinion** | The next mode is checked |

If no mode allows the request, it is denied.

> [!note]
> When RBAC has no rule that allows the request, it answers "no opinion", not "deny". This is why the next mode is still checked.

---

## Key Takeaways

- `Node,RBAC` is the usual combination
- ABAC is hard to maintain, because it needs a restart for each change
- The first mode that allows or denies the request decides
- If no mode allows it, the request is denied
