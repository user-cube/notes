---
title: 05 - Node Affinity
description: "How to attract pods to nodes with flexible rules, and how to combine affinity with taints and tolerations."
---

**Node affinity** attracts pods to certain nodes. It does the same as a [[04 - Node Selectors|node selector]], with more flexible rules and a longer syntax.

---

## Required Rule

This pod only runs on nodes where `size` is `large` or `medium`:

```yaml
apiVersion: v1
kind: Pod
metadata:
  name: data-processor
spec:
  affinity:
    nodeAffinity:
      requiredDuringSchedulingIgnoredDuringExecution:
        nodeSelectorTerms:
          - matchExpressions:
              - key: size
                operator: In
                values:
                  - large
                  - medium
  containers:
    - name: nginx
      image: nginx:1.27
```

If there is more than one item in `nodeSelectorTerms`, the node only has to match one of them. Inside each item, it has to match all the `matchExpressions`.

---

## Preferred Rule

This pod prefers nodes with `size=large`, but can run on any other:

```yaml
apiVersion: v1
kind: Pod
metadata:
  name: data-processor
spec:
  affinity:
    nodeAffinity:
      preferredDuringSchedulingIgnoredDuringExecution:
        - weight: 50
          preference:
            matchExpressions:
              - key: size
                operator: In
                values:
                  - large
  containers:
    - name: nginx
      image: nginx:1.27
```

`weight` goes from 1 to 100. The higher it is, the more the preference counts when the scheduler compares the nodes.

---

## Operators

| Operator | The node matches when |
|---|---|
| `In` | The label has one of the values |
| `NotIn` | The label does not have any of the values, **or does not exist** |
| `Exists` | The label exists, with any value |
| `DoesNotExist` | The label does not exist |
| `Gt`, `Lt` | The value of the label is an integer greater or less than the one given. `values` must contain exactly one string representing an integer, such as `["10"]` |

> [!tip]
> To find nodes that have the label, but with a different value, combine `NotIn` with `Exists`.

---

## Affinity Types

The names have two parts, one for each moment in the life of the pod:

| Type | During scheduling | During execution |
|---|---|---|
| `requiredDuringSchedulingIgnoredDuringExecution` | The rule must match, or the pod stays `Pending` | Label changes are ignored |
| `preferredDuringSchedulingIgnoredDuringExecution` | The scheduler tries to match it, but can use another node | Label changes are ignored |

- **During scheduling**: when the scheduler chooses a node for the pod
- **During execution**: when the pod is already running and the labels of the node change

> [!note]
> A third type, `requiredDuringSchedulingRequiredDuringExecution`, would also remove running pods when the labels stop matching. It has been mentioned as planned, but it is not available.

---

## Taints and Tolerations vs Node Affinity

Imagine that we have a blue node, a green node and some nodes with no colour. We want each coloured pod on the node of its colour, and no other pods on those nodes.

| What we use | Result |
|---|---|
| Only taints and tolerations | Other pods stay out of the coloured nodes, but a blue pod can go to a node with no colour |
| Only node affinity | The blue pod goes to the blue node, but other pods can go there too |
| **Both** | The blue pod goes to the blue node, and no other pods go there |

First we prepare the node:

```bash
kubectl taint nodes node-blue color=blue:NoSchedule
kubectl label nodes node-blue color=blue
```

Then we use both in the pod:

```yaml
apiVersion: v1
kind: Pod
metadata:
  name: blue
spec:
  tolerations:                # allows the pod on the blue node
    - key: color
      operator: Equal
      value: blue
      effect: NoSchedule
  affinity:                   # keeps the pod out of the other nodes
    nodeAffinity:
      requiredDuringSchedulingIgnoredDuringExecution:
        nodeSelectorTerms:
          - matchExpressions:
              - key: color
                operator: In
                values:
                  - blue
  containers:
    - name: nginx
      image: nginx:1.27
```

---

## Key Takeaways

- Node affinity attracts pods to nodes; taints repel them
- `required` rules must match; `preferred` rules are only a preference
- Neither type moves pods that are already running
- To reserve a node for certain pods, combine taints, tolerations and affinity
