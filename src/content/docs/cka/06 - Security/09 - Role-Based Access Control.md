---
title: "09 - Role-Based Access Control"
description: "Create Roles and RoleBindings, and check permissions."
tags:
  - kubernetes
  - cka
  - security
  - rbac
---

There are two steps: create a **Role** with the permissions, and a **RoleBinding** that gives it to a user.

Both belong to a **namespace**, and the permissions only work there.

## 1. Create the Role

```yaml
apiVersion: rbac.authorization.k8s.io/v1
kind: Role
metadata:
  name: developer
rules:
  - apiGroups: [""]
    resources: ["pods"]
    verbs: ["list", "get", "create", "update", "delete"]
  - apiGroups: [""]
    resources: ["configmaps"]
    verbs: ["create"]
```

Each rule has three parts:

| Field | What it is |
|---|---|
| `apiGroups` | The group of the resource. Empty (`""`) for the core group |
| `resources` | The resources, in lowercase and in the plural |
| `verbs` | The actions allowed |

To find the group, see [[07 - API Groups]].

## 2. Create the RoleBinding

```yaml
apiVersion: rbac.authorization.k8s.io/v1
kind: RoleBinding
metadata:
  name: devuser-developer-binding
subjects:
  - kind: User
    name: dev-user
    apiGroup: rbac.authorization.k8s.io
roleRef:
  kind: Role
  name: developer
  apiGroup: rbac.authorization.k8s.io
```

`subjects` can have users, groups and service accounts. `roleRef` cannot be changed later: delete the binding and create it again.

> [!tip] Exam tip: from the command line
> ```bash
> kubectl create role developer --verb=list,get,create,update,delete --resource=pods
> kubectl create rolebinding devuser-developer-binding --role=developer --user=dev-user
> ```
>
> Add `-n <namespace>` to both if it is not the current one.
>
> This Role only has the rule for **Pods**. For the two rules of the example, use the file. Adding `configmaps` to `--resource` is not the same: it would give all those verbs on ConfigMaps, and not only `create`.

## See Them

```bash
kubectl get roles
kubectl get rolebindings
kubectl describe role developer
```

## Check Permissions

```bash
# Mine
kubectl auth can-i create deployments

# Of another user
kubectl auth can-i create deployments --as dev-user

# In another namespace
kubectl auth can-i create pods --as dev-user --namespace test
```

## Limit to Certain Objects

With `resourceNames`, the rule only applies to the objects with those names:

```yaml
rules:
  - apiGroups: [""]
    resources: ["pods"]
    verbs: ["get", "update", "delete"]
    resourceNames: ["blue", "orange"]
```

> [!note]
> It does not work with `create`, because the name may not be known yet when the request is authorised.
