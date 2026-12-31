---
title: "05 - Node Affinity"
description: "Choose the nodes for a Pod with more flexible rules."
tags:
  - kubernetes
  - cka
  - scheduling
---

Node affinity makes sure that certain Pods run on certain nodes. It does the same as a [[04 - Node Selectors|node selector]], with more options and a longer syntax.

## Definition

It goes in `spec.affinity.nodeAffinity`. This example is the same as `nodeSelector` with `size: Large`:

```yaml
apiVersion: v1
kind: Pod
metadata:
  name: myapp-pod
spec:
  containers:
    - name: data-processor
      image: data-processor
  affinity:
    nodeAffinity:
      requiredDuringSchedulingIgnoredDuringExecution:
        nodeSelectorTerms:
          - matchExpressions:
              - key: size
                operator: In
                values:
                  - Large
```

## Operators

| Operator | The node matches when |
|---|---|
| `In` | The label has one of the values |
| `NotIn` | The label does not have any of the values, **or the node does not have the label** |
| `Exists` | It has the label, with any value. Do not set `values` |
| `DoesNotExist` | It does not have the label |
| `Gt`, `Lt` | The value of the label is greater or less than the one given. Only for whole numbers |

- To only accept nodes that **have** the label, with another value, use `NotIn` together with `Exists`
- `Gt` and `Lt` take exactly one value, written as text: `values: ["10"]`

## Types

The name of each type says what happens at two moments: **during scheduling**, when the Pod is created, and **during execution**, when it is already running.

| Type | If no node matches when the Pod is created | If the labels change later |
|---|---|---|
| `requiredDuringSchedulingIgnoredDuringExecution` | The Pod stays `Pending` | Nothing happens |
| `preferredDuringSchedulingIgnoredDuringExecution` | The Pod goes to any available node | Nothing happens |

A third type, `requiredDuringSchedulingRequiredDuringExecution`, has been planned for a long time, but does not exist yet. It would evict the Pods when the labels change.
