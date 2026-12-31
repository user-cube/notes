---
title: "10 - Cluster Roles"
description: "Permissions for the whole cluster."
tags:
  - kubernetes
  - cka
  - security
  - rbac
---

Roles belong to a namespace. Some resources do not, such as nodes. For those there are **ClusterRoles** and **ClusterRoleBindings**.

## Which Resources Belong to a Namespace

| In a namespace | In the cluster |
|---|---|
| Pods, Jobs, Services, Deployments, ReplicaSets | Nodes |
| Roles, RoleBindings | ClusterRoles, ClusterRoleBindings |
| ConfigMaps, Secrets | Namespaces |
| PersistentVolumeClaims | PersistentVolumes, CertificateSigningRequests |

To see them all:

```bash
kubectl api-resources --namespaced=true
kubectl api-resources --namespaced=false
```

## Create a ClusterRole

```yaml
apiVersion: rbac.authorization.k8s.io/v1
kind: ClusterRole
metadata:
  name: cluster-administrator
rules:
  - apiGroups: [""]
    resources: ["nodes"]
    verbs: ["list", "get", "create", "delete"]
```

## Give It to a User

```yaml
apiVersion: rbac.authorization.k8s.io/v1
kind: ClusterRoleBinding
metadata:
  name: cluster-admin-role-binding
subjects:
  - kind: User
    name: cluster-admin
    apiGroup: rbac.authorization.k8s.io
roleRef:
  kind: ClusterRole
  name: cluster-administrator
  apiGroup: rbac.authorization.k8s.io
```

> [!tip] Exam tip: from the command line
> ```bash
> kubectl create clusterrole cluster-administrator --verb=list,get,create,delete --resource=nodes
> kubectl create clusterrolebinding cluster-admin-role-binding --clusterrole=cluster-administrator --user=cluster-admin
> ```

## Also for Resources in Namespaces

A ClusterRole can have permissions on resources such as Pods. The binding decides where they work:

| Role | Binding | Where it works |
|---|---|---|
| Role | RoleBinding | In one namespace |
| ClusterRole | RoleBinding | In the namespace of the binding |
| ClusterRole | ClusterRoleBinding | In **every** namespace |
