---
title: 04 - Cluster Autoscaler
description: "How the Cluster Autoscaler adds and removes nodes, and how it works with the other autoscalers."
---

The scheduler places the pods on nodes with enough free resources. If there are none, the pods stay `Pending`. The **Cluster Autoscaler (CA)** solves this by adding nodes to the cluster.

---

## How It Works

```mermaid
flowchart LR

A[More load] --> B[HPA creates pods]
B --> C{Is there space?}
C -->|Yes| D[Pods run]
C -->|No| E[Pods stay Pending]
E --> F[Cluster Autoscaler<br/>adds a node]
F --> D
```

| Direction | When |
|---|---|
| **Add nodes** | There are pods that cannot be scheduled, and a new node would solve it |
| **Remove nodes** | A node has been little used for some time, and its pods fit on other nodes |

> [!warning]
> It uses the `requests` of the pods, not their real usage. If the CPU and memory `requests` are missing or too low, the scheduler can place the pods on nodes that are already overloaded, and the Cluster Autoscaler does not see the lack of resources.

Missing CPU or memory is the most common reason to add nodes, but not the only one. Others are the maximum number of pods per node, a `hostPort` already in use, or affinity rules.

---

## Cloud Providers

Creating a node means creating a virtual machine, so the Cluster Autoscaler depends on the provider. It works with groups of nodes of the same type, such as:

- **Auto Scaling Groups** in AWS
- **Node pools** in Google Cloud
- **Virtual Machine Scale Sets** in Azure

We define a minimum and a maximum number of nodes for each group. Some managed services already include this feature, and we only have to turn it on.

> [!note]
> A new node usually takes a few minutes to be ready. During that time, the pods stay `Pending`.

---

## Find Problems

```bash
kubectl get pods --field-selector=status.phase=Pending
kubectl describe pod web-6d8f7c9b5d-k2x9p
```

```
Events:
  Type     Reason            From                Message
  ----     ------            ----                -------
  Warning  FailedScheduling  default-scheduler   0/3 nodes are available: 3 Insufficient cpu.
  Normal   TriggeredScaleUp  cluster-autoscaler  pod triggered scale-up: [{workers 3->4 (max: 10)}]
```

A pod can also be `Pending` for reasons that more nodes do not solve, such as a volume that does not exist.

---

## Karpenter

**Karpenter** is an alternative. Instead of using groups of nodes defined before, it chooses the type of machine according to the pods that are waiting. It started at AWS, and also has implementations for other providers.

---

## Key Takeaways

- The Cluster Autoscaler adds nodes when pods have no space, and removes nodes that are little used
- For CPU and memory, it uses the `requests`, not the real usage
- It depends on the cloud provider
