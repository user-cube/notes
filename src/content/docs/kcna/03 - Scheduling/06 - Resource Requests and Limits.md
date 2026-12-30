---
title: 06 - Resource Requests and Limits
description: "How requests and limits work for CPU and memory, what happens with each combination, and how to set defaults with a LimitRange."
---

| | Request | Limit |
|---|---|---|
| **What it is** | The amount counted for the container when choosing a node | The maximum the container can use |
| **Used by** | The scheduler, to choose a node | The node, while the container runs |

If no node has enough capacity left for the requests, the pod stays `Pending`:

```bash
kubectl describe pod web
```

```
Events:
  Type     Reason            Age   From               Message
  ----     ------            ----  ----               -------
  Warning  FailedScheduling  10s   default-scheduler  0/3 nodes are available: 3 Insufficient cpu.
```

---

## Definition

```yaml
apiVersion: v1
kind: Pod
metadata:
  name: web
spec:
  containers:
    - name: nginx
      image: nginx:1.27
      resources:
        requests:
          cpu: 250m
          memory: 128Mi
        limits:
          cpu: 500m
          memory: 256Mi
```

Here, requests and limits are set for each container. In a pod with only regular containers, the scheduler adds up their requests.

> [!note]
> **Init containers** change the calculation. They run one at a time, before the regular containers, so Kubernetes compares the largest init request with the sum of the regular ones and uses the higher value. With an application that requests `500m` and an init container that requests `2` CPUs, the pod needs `2` CPUs, not `2.5`.
>
> Native sidecars, pod overhead and resources set for the whole pod also have their own rules.

---

## Units

**CPU**: `1` is one vCPU in a cloud provider, or one core or hyperthread on a physical machine. We can use decimals or thousandths (`m`):

```
0.1 = 100m        0.5 = 500m        1 = 1000m        minimum: 1m
```

**Memory**: in bytes, or with a suffix:

| Suffix | Name | Bytes |
|---|---|---:|
| `k` | Kilobyte | 1,000 |
| `M` | Megabyte | 1,000,000 |
| `G` | Gigabyte | 1,000,000,000 |
| `Ki` | Kibibyte | 1,024 |
| `Mi` | Mebibyte | 1,048,576 |
| `Gi` | Gibibyte | 1,073,741,824 |

For example, `256Mi` is 268,435,456 bytes.

> [!warning]
> For memory, `m` means thousandths of a byte. `400m` is less than one byte: we probably want `400Mi` or `400M`.

---

## What Happens Above the Limit?

| Resource | Result |
|---|---|
| **CPU** | The container is slowed down (*throttled*), but keeps running |
| **Memory** | The container can be killed with the reason `OOMKilled` (out of memory), and is restarted according to the `restartPolicy` |

---

## Requests and Limits Combinations

By default there are no requests and no limits.

> [!note]
> This table assumes that nothing fills in the missing values. With a LimitRange, for example, a container that declares nothing gets the default values. What counts is the final pod in the cluster, not our file: check it with `kubectl get pod <name> -o yaml`.

| Requests | Limits | CPU | Memory |
|:---:|:---:|---|---|
| No | No | One pod can use most of the CPU and slow down the others | One pod can use most of the memory of the node |
| No | Yes | Requests are set to the same value as the limits | Same as CPU |
| Yes | Yes | Gets a share based on the request when CPU is scarce; cannot go above the limit, even if there is free CPU | The request counts for scheduling; can be killed if it goes above the limit |
| Yes | No | Gets a share based on the request when CPU is scarce; can use any free CPU | The request counts for scheduling; can use free memory, but may be killed if the node runs out |

> [!warning]
> A request is not an absolute guarantee. A CPU request does not give exclusive cores, and a memory request does not set memory aside or protect the pod if the node runs out of it.

CPU and memory behave differently when another pod needs what it requested:

- **CPU** can be shared again at any moment, by slowing down the pod that is using more than its request
- **Memory** cannot be taken back like that. If the node runs out, pods have to be killed or evicted, and those using more than their requests are the main candidates

> [!tip]
> Set requests for every container. It is also usual to set a memory limit. A CPU limit is a choice: without it, pods can use CPU that would otherwise be idle.

---

## Quality of Service

Kubernetes gives each pod a class, based on its CPU and memory requests and limits. The table shows the rules when they are set for each container:

| Class | When |
|---|---|
| **Guaranteed** | Every container has CPU and memory limits, and requests equal to them |
| **Burstable** | The pod is not Guaranteed, and at least one container has a CPU or memory request or limit |
| **BestEffort** | No container has CPU or memory requests or limits |

The class helps to predict which pods are removed first when a node runs out of memory: usually BestEffort, then Burstable. But it is not a fixed order. The kubelet looks at:

1. Whether the pod uses more than its requests
2. The priority of the pod
3. How much it uses compared with its requests

---

## Default Values With a LimitRange

A **LimitRange** sets defaults and boundaries for the containers in a namespace:

```yaml
apiVersion: v1
kind: LimitRange
metadata:
  name: container-limits
  namespace: dev
spec:
  limits:
    - type: Container
      defaultRequest:       # request, if not declared
        cpu: 250m
        memory: 128Mi
      default:              # limit, if not declared
        cpu: 500m
        memory: 256Mi
      min:
        cpu: 100m
        memory: 64Mi
      max:
        cpu: "1"
        memory: 1Gi
```

Creating or changing a LimitRange does not change the pods that already exist.

| | LimitRange | ResourceQuota |
|---|---|---|
| **Applies to** | Each container or pod | The total of the namespace |
| **Can set defaults** | Yes | No |

See [[10 - Resource Quotas]] for the limits of a whole namespace.

---

## Key Takeaways

- Requests are used to choose the node; limits are applied while the container runs
- Above the limit, CPU is throttled and memory can lead to `OOMKilled`
- If we only set limits, the requests get the same values
- A LimitRange sets default values; a ResourceQuota limits the namespace
