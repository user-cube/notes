---
title: "02 - Labels and Selectors"
description: "Group objects with labels, find them with selectors, and add details with annotations."
tags:
  - kubernetes
  - cka
  - scheduling
---

Labels and selectors group objects by what they have in common, and filter them.

| | What it is |
|---|---|
| **Label** | A property attached to an object, as `key: value` |
| **Selector** | A filter that finds the objects with certain labels |

## Labels

They go in `metadata.labels`. An object can have as many as we want:

```yaml
apiVersion: v1
kind: Pod
metadata:
  name: web
  labels:
    app: web
    env: prod
spec:
  containers:
    - name: nginx
      image: nginx
```

## Selectors

To find the Pods with a label:

```bash
kubectl get pods --selector app=web
```

Kubernetes also uses them internally to connect objects. A ReplicaSet finds its Pods this way:

```yaml
apiVersion: apps/v1
kind: ReplicaSet
metadata:
  name: web
spec:
  replicas: 3
  selector:
    matchLabels:
      app: web        # has to match...
  template:
    metadata:
      labels:
        app: web      # ...the labels of the Pods
    spec:
      containers:
        - name: nginx
          image: nginx
```

Services, Deployments and Network Policies work in the same way.

## Annotations

They store extra information that is not used to select objects, such as a version, a contact or the settings of another tool:

```yaml
metadata:
  annotations:
    buildVersion: "1.34"
```
