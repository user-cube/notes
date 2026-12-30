---
title: 09 - Namespaces
description: "What namespaces are for, which ones exist by default, how services communicate between them, and how to use them with kubectl."
---

A **namespace** divides a cluster into separate groups of resources. It helps to keep teams, environments or applications apart, and makes it harder to change the wrong resources by accident.

---

## Default Namespaces

| Namespace | Purpose |
|---|---|
| `default` | Used when we do not specify one |
| `kube-system` | Pods and services of Kubernetes itself |
| `kube-public` | Meant for cluster information that can be public. This is a convention: who can read it still depends on the authorization rules |
| `kube-node-lease` | Heartbeats used to detect node failures |

Each namespace can have its own:

- **Permissions**, which define who can do what. See [[07 - Role-Based Access Control]]
- **Limits**, set with [[10 - Resource Quotas]]

> [!warning]
> Namespaces do not isolate the network. By default, a pod can reach pods in any other namespace. To restrict it we need [[12 - Network Policies]], and a network plugin that supports them.

> [!note]
> Some resources do not belong to a namespace, such as Nodes and PersistentVolumes. List them with `kubectl api-resources --namespaced=false`.

---

## Communication Between Services

When a Service is created, it gets a DNS name:

| From | Name to use |
|---|---|
| The same namespace | `db` |
| Another namespace | `db.dev` or `db.dev.svc.cluster.local` |

The full name has four parts:

```
db   .  dev        .  svc      .  cluster.local
│       │             │           │
│       │             │           └─ cluster domain (default)
│       │             └─ type: Service
│       └─ namespace
└─ service name
```

---

## Create a Namespace

```yaml
# namespace.yaml
apiVersion: v1
kind: Namespace
metadata:
  name: dev
```

```bash
kubectl create -f namespace.yaml
```

Or directly:

```bash
kubectl create namespace dev
```

```
namespace/dev created
```

---

## Use a Namespace

Choose it in the command:

```bash
kubectl get pods -n dev
kubectl create -f pod.yaml -n dev
```

Or in the file, so that the resource is always created in the same place:

```yaml
apiVersion: v1
kind: Pod
metadata:
  name: nginx
  namespace: dev
spec:
  containers:
    - name: nginx
      image: nginx:1.27
```

List the pods of every namespace:

```bash
kubectl get pods --all-namespaces   # or -A
```

```
NAMESPACE     NAME                       READY   STATUS    RESTARTS   AGE
default       web-7c5ddbdf54-2xkqp       1/1     Running   0          10m
dev           nginx                      1/1     Running   0          1m
kube-system   coredns-668d6bf9bc-7wq2l   1/1     Running   0          5d
```

---

## Change the Default Namespace

To avoid writing `-n dev` in every command:

```bash
kubectl config set-context --current --namespace=dev
```

```
Context "my-cluster" modified.
```

Check which one is in use:

```bash
kubectl config view --minify -o jsonpath='{..namespace}'
```

If the result is empty, the context does not define a namespace, and `kubectl` uses `default`.

---

## Key Takeaways

- Namespaces group resources, and can have their own permissions and quotas
- A new cluster starts with four namespaces, and `default` is the one we use unless we choose another
- Services in other namespaces are reached with `<service>.<namespace>`
- Namespaces alone do not block network traffic
