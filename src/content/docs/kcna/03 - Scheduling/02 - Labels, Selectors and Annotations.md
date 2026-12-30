---
title: 02 - Labels, Selectors and Annotations
description: "How labels group objects, how selectors filter and connect them, and what annotations are for."
---

- **Labels** are key-value pairs that describe an object
- **Selectors** use labels to find objects
- **Annotations** store extra information that is not used to select objects

---

## Labels

We add them under `metadata.labels`, and can use as many as we need:

```yaml
apiVersion: v1
kind: Pod
metadata:
  name: web
  labels:
    app: shop
    tier: frontend
    env: dev
spec:
  containers:
    - name: nginx
      image: nginx:1.27
```

We can also change them in an existing object:

```bash
kubectl label pod web version=v1               # add
kubectl label pod web env=staging --overwrite  # change
kubectl label pod web version-                 # remove
```

---

## Filter With Selectors

```bash
kubectl get pods --selector app=shop    # or -l app=shop
```

```
NAME   READY   STATUS    RESTARTS   AGE
api    1/1     Running   0          5m
web    1/1     Running   0          5m
```

| Selector | Finds objects where |
|---|---|
| `app=shop` | `app` is `shop` |
| `env!=prod` | `env` is not `prod`, or is not set |
| `app=shop,env=dev` | Both conditions are true |
| `'env in (dev,staging)'` | `env` is one of the values |
| `tier` | The label `tier` exists |

---

## Connect Objects

Kubernetes also uses labels and selectors internally. A ReplicaSet uses them to find its pods, and a Service to know where to send traffic:

```yaml
apiVersion: apps/v1
kind: ReplicaSet
metadata:
  name: shop
  labels:
    app: shop           # 1. labels of the ReplicaSet itself
spec:
  replicas: 3
  selector:
    matchLabels:
      app: shop         # 2. pods to look for
  template:
    metadata:
      labels:
        app: shop       # 3. labels of the pods; must match 2
    spec:
      containers:
        - name: nginx
          image: nginx:1.27
```

```yaml
apiVersion: v1
kind: Service
metadata:
  name: shop
spec:
  selector:
    app: shop           # sends traffic to the pods with this label
  ports:
    - port: 80
```

> [!note]
> The syntax is not always the same. A ReplicaSet uses `matchLabels`, while a Service lists the labels directly under `selector`.

---

## Annotations

They hold information for people and tools, such as a build version, a contact or the settings of an integration:

```yaml
metadata:
  annotations:
    example.com/build-version: "1.4.2"
    example.com/contact: "team-shop"
```

| | Labels | Annotations |
|---|---|---|
| **Used by selectors** | Yes | No |
| **Purpose** | Identify and group objects | Store extra information |
| **Values** | Short, limited characters | Can be long, any text |

---

## Key Takeaways

- Labels identify objects, and selectors find them
- ReplicaSets, Deployments and Services depend on labels to find their pods
- Annotations are not used to select objects
