---
title: "12 - Priority Classes"
description: "Give some Pods priority over others, and decide whether they can evict them."
tags:
  - kubernetes
  - cka
  - scheduling
---

Not all Pods are equally important. A **PriorityClass** defines how important a Pod is, so that the scheduler places the most important ones first, even if it has to evict less important Pods to make room.

> [!note] Priority is not a guarantee
> A Pod with high priority still needs a node that meets its requirements. If evicting other Pods is not enough to fit it, it stays pending.

## Priority Values

The higher the number, the higher the priority.

| Range | Used for |
|---|---|
| From -2,147,483,648 to 1,000,000,000 | Your own applications |
| Around 2,000,000,000 | System components |

Kubernetes already comes with two classes for the system components: `system-cluster-critical` (2,000,000,000) and `system-node-critical` (2,000,001,000).

```bash
kubectl get priorityclass
```

## Create a PriorityClass

```yaml
apiVersion: scheduling.k8s.io/v1
kind: PriorityClass
metadata:
  name: high-priority
value: 1000000
description: "For the most important applications"
```

A PriorityClass does not belong to any namespace.

## Use It in a Pod

Set its name in `spec.priorityClassName`:

```yaml
apiVersion: v1
kind: Pod
metadata:
  name: nginx
spec:
  priorityClassName: high-priority
  containers:
    - name: nginx
      image: nginx
```

If the class does not exist, the Pod is rejected.

## Default Priority

A Pod with no `priorityClassName` has priority **0**. To change that value, create a class with `globalDefault: true`:

```yaml
apiVersion: scheduling.k8s.io/v1
kind: PriorityClass
metadata:
  name: default-priority
value: 1000
globalDefault: true
```

Only **one** PriorityClass can be the global default. It only applies to Pods created after it.

## What Happens When Resources Run Out

**The Pods are still waiting to be scheduled.** The scheduler places the ones with the highest priority first. If there are still resources left, it places the others.

**The lower priority Pods are already running.** It depends on the `preemptionPolicy` in the class of the new Pod:

| `preemptionPolicy` | What happens |
|---|---|
| `PreemptLowerPriority` (default) | If there are not enough resources, Pods with lower priority are evicted to make room |
| `Never` | The new Pod waits in the queue until there are resources, without evicting any Pod |

```mermaid
flowchart TD
    A["New Pod with high priority"] --> B{"Is there room?"}
    B -->|Yes| C["Scheduled"]
    B -->|No| D{"preemptionPolicy"}
    D -->|PreemptLowerPriority| E["Evicts lower priority Pods"] --> C
    D -->|Never| F["Waits in the queue"]
```

With `Never`, the Pod still goes ahead of the lower priority Pods in the queue. It can also be evicted by Pods with a higher priority than its own.
