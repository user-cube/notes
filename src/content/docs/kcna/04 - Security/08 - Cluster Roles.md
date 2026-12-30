---
title: 08 - Cluster Roles
description: "How to give permissions on cluster resources, or in every namespace, with ClusterRoles and ClusterRoleBindings."
---

Roles belong to a namespace, but some resources do not, such as nodes. For these we use **ClusterRoles** and **ClusterRoleBindings**.

---

## Namespaced and Cluster Resources

| Scope | Examples | List them |
|---|---|---|
| **Namespace** | Pods, Deployments, Services, Roles | `kubectl api-resources --namespaced=true` |
| **Cluster** | Nodes, Namespaces, PersistentVolumes, ClusterRoles | `kubectl api-resources --namespaced=false` |

---

## Example

```yaml
# cluster-role.yaml
apiVersion: rbac.authorization.k8s.io/v1
kind: ClusterRole
metadata:
  name: node-viewer
rules:
  - apiGroups: [""]
    resources: ["nodes"]
    verbs: ["get", "list", "watch"]
```

```yaml
# cluster-role-binding.yaml
apiVersion: rbac.authorization.k8s.io/v1
kind: ClusterRoleBinding
metadata:
  name: node-viewer-binding
subjects:
  - kind: User
    name: ops-user
    apiGroup: rbac.authorization.k8s.io
roleRef:
  kind: ClusterRole
  name: node-viewer
  apiGroup: rbac.authorization.k8s.io
```

```bash
kubectl create -f cluster-role.yaml
kubectl create -f cluster-role-binding.yaml
kubectl auth can-i list nodes --as ops-user
```

```
yes
```

---

## Which Binding to Use?

A ClusterRole can also have permissions on namespaced resources, such as pods. The binding decides **where** they apply:

| Role | Binding | Result |
|---|---|---|
| Role | RoleBinding | Permissions in one namespace |
| ClusterRole | RoleBinding | The permissions of the ClusterRole, but only in the namespace of the binding |
| ClusterRole | ClusterRoleBinding | Permissions in **every** namespace, and on cluster resources |

> [!tip]
> The second option avoids repeating the same Role in each namespace: we write one ClusterRole, and create a RoleBinding where it is needed.

---

## Default ClusterRoles

| ClusterRole | Permissions |
|---|---|
| `cluster-admin` | Everything |
| `admin` | Most resources in a namespace, including Roles and RoleBindings |
| `edit` | Read and change most resources in a namespace, but not Roles or RoleBindings |
| `view` | Read most resources in a namespace, but not Secrets, Roles or RoleBindings |

> [!warning]
> `edit` can read Secrets, and run pods with any service account in the namespace. It gives more access than its name suggests.

---

## Key Takeaways

- ClusterRoles do not belong to a namespace
- They are needed for cluster resources, such as nodes
- With a ClusterRoleBinding, the permissions apply to the whole cluster
- With a RoleBinding, they only apply to one namespace
