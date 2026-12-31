---
title: "08 - Authorization"
description: "The ways to decide what each user can do."
tags:
  - kubernetes
  - cka
  - security
---

[[02 - Authentication]] confirms who the user is. **Authorization** decides what they can do.

| Mode | How it works |
|---|---|
| **Node** | Allows what the kubelets need |
| **ABAC** | Permissions defined for each user, in a file |
| **RBAC** | Permissions defined in roles, which are given to users |
| **Webhook** | Asks an external service |
| **AlwaysAllow** | Allows everything, with no checks |
| **AlwaysDeny** | Denies everything |

## Node

The kubelet reads Services, endpoints, nodes and Pods from the API server, and writes the state of the node, of the Pods, and events. The Node Authorizer allows these requests.

It is used for requests from `system:node:<name>`, in the `system:nodes` group. This identity is in the certificate of each kubelet.

## ABAC

**Attribute-Based Access Control** connects each user or group to a set of permissions, in a file with one JSON object per line:

```json
{"apiVersion": "abac.authorization.kubernetes.io/v1beta1", "kind": "Policy", "spec": {"user": "dev-user", "namespace": "*", "resource": "pods", "apiGroup": "*"}}
```

It is hard to maintain: for each change, we edit the file and restart the API server. RBAC is normally used instead.

## RBAC

**Role-Based Access Control** gives the permissions to a **role**, and then gives the role to users. When we change the role, it changes for everyone who has it, with no restarts.

```mermaid
flowchart LR
    U1["dev-user"] --> R["Role: developer"]
    U2["dev-user-2"] --> R
    R --> P["View, create and delete Pods<br/>Create ConfigMaps"]
```

See [[09 - Role-Based Access Control]].

## Webhook

The API server asks an external tool, such as **Open Policy Agent**, if the user can do the operation. The tool answers yes or no.

## Choose the Modes

They are set in an option of the API server. Without it, the default is `AlwaysAllow`. kubeadm uses `Node,RBAC`:

```text
--authorization-mode=Node,RBAC
```

To add `Webhook`, the API server also needs a file that says how to reach the external service. Without it, **it does not start**:

```text
--authorization-mode=Node,RBAC,Webhook
--authorization-webhook-config-file=/path/to/webhook-config.yaml
```

With several modes, the request goes through them **in order**. Each one can:

- **Allow** it: the request is accepted and the others are not asked
- **Have no opinion**: the next one is asked
- **Deny** it: the request is refused at once

If none allows it, it is refused.

> [!note] "No opinion" is not "deny"
> When RBAC has no rule for a request, it does not deny it: it has no opinion, and the next mode is asked. A webhook can deny it explicitly.

> [!tip] Exam tip: see the modes in use
> `grep authorization-mode /etc/kubernetes/manifests/kube-apiserver.yaml`
