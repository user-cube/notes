---
title: "04 - Node Selectors"
description: "The simplest way to choose the nodes where a Pod can run."
tags:
  - kubernetes
  - cka
  - scheduling
---

A node selector limits a Pod to the nodes with a certain label.

## 1. Label the Node

```bash
kubectl label nodes node01 size=Large
```

## 2. Use the Label in the Pod

```yaml
apiVersion: v1
kind: Pod
metadata:
  name: myapp-pod
spec:
  containers:
    - name: data-processor
      image: data-processor
  nodeSelector:
    size: Large
```

If no node has the label, the Pod stays `Pending`.

## Limitations

A node selector only checks that the labels are the same. It cannot say "large **or** medium", or "any node that is **not** small". For that, use [[05 - Node Affinity]].

> [!tip] Exam tip: see the labels of the nodes
> `kubectl get nodes --show-labels`
