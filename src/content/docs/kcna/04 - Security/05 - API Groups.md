---
title: 05 - API Groups
description: "How the Kubernetes API is organized into groups, versions, resources and verbs, and how to call it directly."
---

The Kubernetes API is divided into **groups**. We need them to write the `apiVersion` of an object and the rules in [[07 - Role-Based Access Control]].

---

## Core and Named Groups

| | Core group | Named groups |
|---|---|---|
| **Path** | `/api/v1` | `/apis/<group>/<version>` |
| **apiVersion** | `v1` | `<group>/<version>`, such as `apps/v1` |
| **Examples** | Pods, Services, Namespaces, Nodes, ConfigMaps, Secrets | Deployments, NetworkPolicies, Roles |

The core group is the oldest. New features are usually added to named groups, which are better organized.

| Named group | Resources |
|---|---|
| `apps` | Deployments, ReplicaSets, DaemonSets, StatefulSets |
| `batch` | Jobs, CronJobs |
| `networking.k8s.io` | NetworkPolicies, Ingresses |
| `rbac.authorization.k8s.io` | Roles, RoleBindings, ClusterRoles, ClusterRoleBindings |
| `storage.k8s.io` | StorageClasses |
| `certificates.k8s.io` | CertificateSigningRequests |

---

## From Group to Verb

```mermaid
flowchart LR

G[Group<br/>apps] --> V[Version<br/>v1] --> R[Resource<br/>deployments] --> A[Verbs<br/>get, list, create, delete]
```

RBAC rules use three of these parts: the group, the resource and the verbs. They do not include the version.

There are also paths that are not resources, such as `/version`, `/livez`, `/readyz` and `/metrics`.

---

## Call the API Directly

Without credentials, most requests are refused:

```bash
curl --cacert ca.crt https://<api-server>:6443/api/v1/pods
```

```json
{
  "kind": "Status",
  "apiVersion": "v1",
  "status": "Failure",
  "message": "pods is forbidden: User \"system:anonymous\" cannot list resource \"pods\" in API group \"\" at the cluster scope",
  "reason": "Forbidden",
  "code": 403
}
```

`kubectl proxy` makes this easier. It listens on our machine, and adds the credentials of our kubeconfig to each request:

```bash
kubectl proxy
```

```
Starting to serve on 127.0.0.1:8001
```

In another terminal:

```bash
curl http://localhost:8001/apis/apps/v1
```

> [!warning]
> The requests are still authenticated, with our user. While the proxy is running, any program on our machine can use it with our permissions.

---

## kubectl proxy vs kube-proxy

| | kubectl proxy | kube-proxy |
|---|---|---|
| **Where it runs** | On our machine | On the nodes of the cluster |
| **Purpose** | Access to the Kubernetes API | Network rules for Services |

---

## Key Takeaways

- The core group uses `/api/v1`; the named groups use `/apis/<group>/<version>`
- RBAC permissions combine groups, resources and verbs
- `kubectl proxy` and kube-proxy are different things
