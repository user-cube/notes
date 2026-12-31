---
title: "07 - API Groups"
description: "How the Kubernetes API is organised, and how to explore it."
tags:
  - kubernetes
  - cka
  - security
  - api
---

The API is divided into groups. They matter for [[09 - Role-Based Access Control|RBAC]], where each rule needs the group of the resource.

| Group | Address | What it has |
|---|---|---|
| **Core** | `/api/v1` | The original resources: Pods, Services, Nodes, Namespaces, ConfigMaps, Secrets, PersistentVolumes |
| **Named** | `/apis/<group>` | Everything newer, better organised |

New features are added to the named groups. Some examples:

| Group | Resources |
|---|---|
| `apps` | Deployments, ReplicaSets, StatefulSets, DaemonSets |
| `networking.k8s.io` | NetworkPolicies, Ingresses |
| `storage.k8s.io` | StorageClasses |
| `rbac.authorization.k8s.io` | Roles, RoleBindings |
| `certificates.k8s.io` | CertificateSigningRequests |

Each resource has **verbs**, the actions we can do: `get`, `list`, `create`, `update`, `patch`, `delete`, `watch`.

> [!tip] Exam tip: find the group of a resource
> `kubectl api-resources` shows it in the `APIVERSION` column. `apps/v1` means the group `apps`. If it only says `v1`, it is the core group, written as `""` in a Role.

## Call the API Directly

A call with no authentication is refused, except for a few addresses such as `/version`. The easiest way is to use a proxy:

```bash
kubectl proxy
```

It listens on port 8001 and uses the credentials in our kubeconfig. In another terminal:

```bash
curl http://localhost:8001/apis
```

> [!warning] kubectl proxy is not kube-proxy
> - **kubectl proxy**: created by `kubectl` on our machine, to access the API
> - **[[07 - Kube Proxy|kube-proxy]]**: runs on every node, and makes Services work
