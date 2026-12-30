---
title: 04 - Node Selectors
description: "The simplest way to choose the nodes where a pod can run, and its limitations."
---

A **node selector** limits a pod to the nodes that have certain labels. It is the simplest way to choose where a pod runs.

---

## 1. Label the Node

```bash
kubectl label nodes worker-1 size=large
```

```
node/worker-1 labeled
```

Check the result:

```bash
kubectl get nodes -L size
```

```
NAME            STATUS   ROLES           AGE   VERSION   SIZE
control-plane   Ready    control-plane   5d    v1.34.0
worker-1        Ready    <none>          5d    v1.34.0   large
worker-2        Ready    <none>          5d    v1.34.0
```

---

## 2. Use the Label in the Pod

```yaml
apiVersion: v1
kind: Pod
metadata:
  name: data-processor
spec:
  nodeSelector:
    size: large
  containers:
    - name: nginx
      image: nginx:1.27
```

If no node has the label, the pod stays `Pending`.

> [!tip]
> Nodes already have some labels, such as `kubernetes.io/hostname`, `kubernetes.io/arch` and `kubernetes.io/os`. List them with `kubectl get nodes --show-labels`.

---

## Limitations

With several labels, the node must have **all** of them. We cannot write rules such as:

- `large` **or** `medium`
- **not** `small`
- `large` if possible, otherwise any node

For these we need [[05 - Node Affinity]].

---

## Key Takeaways

- `nodeSelector` uses the labels of the nodes
- The label must be on the node before the pod is scheduled
- It only supports exact matches
