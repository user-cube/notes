---
title: 07 - Role-Based Access Control
description: "How to give permissions in a namespace with Roles and RoleBindings, and how to check them."
---

**RBAC** uses two objects to give permissions in a namespace:

| Object | What it defines |
|---|---|
| **Role** | What can be done |
| **RoleBinding** | Who can do it |

```mermaid
flowchart LR

U[User, group or<br/>service account] --> RB[RoleBinding] --> R[Role] --> P[Permissions]
```

---

## Create a Role

Each rule has three parts: `apiGroups`, `resources` and `verbs`.

```yaml
# role.yaml
apiVersion: rbac.authorization.k8s.io/v1
kind: Role
metadata:
  name: developer
  namespace: dev
rules:
  - apiGroups: [""]          # "" is the core group
    resources: ["pods"]
    verbs: ["get", "list", "watch", "create", "delete"]
  - apiGroups: ["apps"]
    resources: ["deployments"]
    verbs: ["get", "list", "watch"]
```

| Verbs | Used for |
|---|---|
| `get`, `list`, `watch` | Read |
| `create`, `update`, `patch` | Create and change |
| `delete`, `deletecollection` | Delete |

> [!note]
> RBAC rules only **allow**. There is no way to write a rule that denies.

---

## Assign It to a User

```yaml
# role-binding.yaml
apiVersion: rbac.authorization.k8s.io/v1
kind: RoleBinding
metadata:
  name: developer-binding
  namespace: dev
subjects:
  - kind: User
    name: dev-user
    apiGroup: rbac.authorization.k8s.io
roleRef:
  kind: Role
  name: developer
  apiGroup: rbac.authorization.k8s.io
```

```bash
kubectl create -f role.yaml
kubectl create -f role-binding.yaml
```

We can also create them without files. This is a simpler example:

```bash
kubectl create role pod-reader --verb=get,list,watch --resource=pods -n dev
kubectl create rolebinding pod-reader-binding --role=pod-reader --user=dev-user -n dev
```

> [!note]
> The `roleRef` of a binding cannot be changed. To use another role, delete the binding and create it again.

---

## Inspect

```bash
kubectl get roles -n dev
kubectl get rolebindings -n dev
kubectl describe role developer -n dev
```

```
Name:         developer
Labels:       <none>
Annotations:  <none>
PolicyRule:
  Resources         Non-Resource URLs  Resource Names  Verbs
  ---------         -----------------  --------------  -----
  pods              []                 []              [get list watch create delete]
  deployments.apps  []                 []              [get list watch]
```

---

## Check Permissions

```bash
kubectl auth can-i create deployments -n dev
```

```
yes
```

Users with permission to impersonate others, such as administrators, can check another user:

```bash
kubectl auth can-i create deployments -n dev --as dev-user
```

```
no
```

List everything we can do in a namespace:

```bash
kubectl auth can-i --list -n dev
```

---

## Limit to Specific Objects

With `resourceNames`, a rule only applies to objects with those names:

```yaml
rules:
  - apiGroups: [""]
    resources: ["configmaps"]
    resourceNames: ["app-config"]
    verbs: ["get", "update"]
```

> [!note]
> It cannot limit `create`, because the name may not be known when the request is authorized.

---

## Key Takeaways

- A Role defines the permissions, and a RoleBinding gives them to someone
- Both belong to a namespace
- RBAC has no deny rules
- `kubectl auth can-i` checks the permissions
- For the whole cluster, see [[08 - Cluster Roles]]
