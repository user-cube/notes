---
title: "03 - Taints and Tolerations"
description: "Stop Pods from running on certain nodes, unless they tolerate it."
tags:
  - kubernetes
  - cka
  - scheduling
---

| | Where it goes | What it does |
|---|---|---|
| **Taint** | On the node | Repels Pods |
| **Toleration** | On the Pod | Lets the Pod ignore a taint |

Without restrictions, the scheduler spreads the Pods across the nodes. Taints and tolerations restrict which Pods each node accepts.

## Example

We have 3 nodes and 4 Pods. Node 1 has a blue taint.

- **No Pod has tolerations**: all of them go to nodes 2 and 3
- **Pod 4 tolerates blue**: it is the only one that can go to node 1. The others go to nodes 2 and 3

> [!warning] A toleration does not attract the Pod
> Pod 4 **can** go to node 1, but it can also end up on nodes 2 or 3. To send a Pod to a certain node, use [[05 - Node Affinity]].

## Add a Taint

```bash
kubectl taint nodes node01 app=blue:NoSchedule
```

The last part is the **effect**, what happens to the Pods that do not tolerate the taint:

| Effect | New Pods | Pods already on the node |
|---|---|---|
| `NoSchedule` | Do not go to the node | Stay |
| `PreferNoSchedule` | The scheduler avoids the node, but it is not guaranteed | Stay |
| `NoExecute` | Do not go to the node | Are evicted |

## Add a Toleration

```yaml
apiVersion: v1
kind: Pod
metadata:
  name: myapp-pod
spec:
  containers:
    - name: nginx
      image: nginx
  tolerations:
    - key: "app"
      operator: "Equal"
      value: "blue"
      effect: "NoSchedule"
```

Write the values in double quotes, so that YAML always reads them as text.

## Control Plane Nodes

kubeadm puts a taint on the control plane nodes, so our Pods do not run there:

```bash
kubectl describe node controlplane | grep Taint
```

```text
Taints: node-role.kubernetes.io/control-plane:NoSchedule
```

It can be removed, but it is not good practice. In older versions, the name ended in `master`.

To remove taints, see [[15 - Exam Tips]].
