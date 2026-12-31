---
title: "11 - Cluster Autoscaler"
description: "Add nodes when Pods do not fit in the cluster."
tags:
  - kubernetes
  - cka
  - autoscaling
---

The scheduler places Pods on the nodes that have free resources. If no node has enough, the Pods stay `Pending`.

This is when the **Cluster Autoscaler** helps:

- **Pods that do not fit**: it adds nodes to the cluster, if that solves the problem
- **Nodes with little use**, whose Pods fit on other nodes: it removes them

```mermaid
flowchart LR
    A["Pod Pending"] --> B["Cluster Autoscaler"] --> C["Cloud provider<br/>creates a node"] --> D["Pod is scheduled"]
```

It depends on the **cloud provider**, because it is the one that creates and deletes the machines. The configuration is different in each one.

It looks at the **requests** of the Pods, not at how much CPU and memory they are really using.

## When It Does Not Add Nodes

- A new node would not be able to run the Pod either, because of its requests, taints, affinity or the zone of its volumes
- The group of nodes has reached its maximum size
- The cloud provider has no machines available, or the account has reached its quota
