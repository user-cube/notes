---
title: 03 - Taints and Tolerations
description: "How taints keep pods away from nodes, how tolerations allow them, and the three taint effects."
---

- A **taint** is applied to a **node** and repels pods
- A **toleration** is applied to a **pod** and lets it ignore a matching taint

Without restrictions, the scheduler tries to spread the pods across the nodes. Taints and tolerations limit which pods each node accepts.

---

## Example

We have 3 nodes and 4 pods. Node 1 has the taint `app=blue:NoSchedule`.

**Scenario 1**: no pod has a toleration. All of them go to nodes 2 and 3.

**Scenario 2**: pod 4 tolerates the taint. It is the only one that can go to node 1, but it can also go to nodes 2 and 3.

```mermaid
flowchart LR

P1[Pods 1, 2 and 3] --> N23[Nodes 2 and 3<br/>no taint]
P4[Pod 4<br/>tolerates blue] --> N1[Node 1<br/>taint blue]
P4 -.->|also possible| N23
```

> [!warning]
> A toleration does not send a pod to the node with the taint. It only **allows** it to go there. To attract a pod to a node, use [[05 - Node Affinity]].

---

## Add a Taint to a Node

```bash
kubectl taint nodes <node-name> <key>=<value>:<effect>
```

```bash
kubectl taint nodes node-1 app=blue:NoSchedule
```

```
node/node-1 tainted
```

To remove it, add `-` at the end:

```bash
kubectl taint nodes node-1 app=blue:NoSchedule-
```

---

## Taint Effects

The effect defines what happens to pods that do not tolerate the taint:

| Effect | New pods | Pods already on the node |
|---|---|---|
| `NoSchedule` | Not scheduled on the node | Stay |
| `PreferNoSchedule` | The scheduler avoids the node, but may still use it | Stay |
| `NoExecute` | Not scheduled on the node | Evicted |

---

## Add a Toleration to a Pod

```yaml
apiVersion: v1
kind: Pod
metadata:
  name: blue
spec:
  containers:
    - name: nginx
      image: nginx:1.27
  tolerations:
    - key: "app"
      operator: "Equal"
      value: "blue"
      effect: "NoSchedule"
```

| Operator | Matches when |
|---|---|
| `Equal` (default) | The key, value and effect are the same |
| `Exists` | The key and effect are the same. It has no `value` |

> [!note]
> These values must be strings. Quotes are only required when YAML would read the value as another type, such as `"true"` or `"1"`, but using them always is a safe habit.

With `NoExecute`, `tolerationSeconds` defines how long the pod can stay on the node before being evicted.

---

## Control Plane Nodes

Control plane nodes are also nodes. Tools such as kubeadm add a taint to them, so that our applications are not scheduled there:

```bash
kubectl describe node control-plane | grep Taints
```

```
Taints:             node-role.kubernetes.io/control-plane:NoSchedule
```

We can remove this taint, for example in a single-node test cluster, but it is not recommended in production.

> [!note]
> Older material shows `node-role.kubernetes.io/master:NoSchedule`. kubeadm stopped using that name in version 1.25.

---

## Key Takeaways

- Taints go on nodes, tolerations go on pods
- The three effects are `NoSchedule`, `PreferNoSchedule` and `NoExecute`
- Only `NoExecute` affects pods that are already running
- A toleration allows a pod on a node, but does not guarantee that it goes there
