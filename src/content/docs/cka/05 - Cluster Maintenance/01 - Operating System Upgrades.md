---
title: "01 - Operating System Upgrades"
description: "Take a node out of service safely, and put it back."
tags:
  - kubernetes
  - cka
  - maintenance
---

Before updating or restarting a node, move its workloads to the others.

## Steps

**1. Drain the node.** Its Pods are evicted and created again on other nodes. The node is also marked as unschedulable, so it gets no new Pods:

```bash
kubectl drain node-1 --ignore-daemonsets
```

**2. Do the maintenance**, and restart the node if needed.

**3. Make the node available again**:

```bash
kubectl uncordon node-1
```

The Pods that were moved do not come back by themselves. The node only gets new ones.

## Drain, Cordon and Uncordon

| Command | New Pods | Pods already on the node |
|---|---|---|
| `kubectl cordon` | Not accepted | Stay |
| `kubectl drain` | Not accepted | Are evicted |
| `kubectl uncordon` | Accepted | Stay |

`drain` already does the `cordon`.

## When Drain Does Not Work

| Reason | Option |
|---|---|
| There are Pods from a DaemonSet | `--ignore-daemonsets`. They are **not removed**: they stay on the node |
| Pods use `emptyDir` volumes | `--delete-emptydir-data`. The data is lost |
| A Pod has no controller, such as a ReplicaSet | `--force`. The Pod is deleted and **is not created again** |

> [!note] Stuck on a PodDisruptionBudget
> A PodDisruptionBudget (PDB) sets how many Pods of an application have to stay available. If evicting one breaks that rule, `drain` keeps trying until it is possible. See which one is blocking with `kubectl get pdb -A`: normally the application needs more replicas, or some of its Pods are not ready.

> [!warning] If a node goes down without a drain
> Its Pods are normally evicted after 5 minutes, and created on other nodes if a controller manages them. See [[04 - Kube Controller Manager]].
