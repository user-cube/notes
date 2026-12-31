---
title: "07 - Resource Requirements"
description: "Requests and limits for CPU and memory, and how to control them in a namespace."
tags:
  - kubernetes
  - cka
  - scheduling
---

Each Pod needs a certain amount of CPU and memory. The scheduler uses these values to choose a node. If no node has enough, the Pod stays `Pending`.

| | What it is |
|---|---|
| **Request** | The amount the container needs. The scheduler only picks a node with that much not yet requested by other Pods |
| **Limit** | The maximum the container can use |

```yaml
apiVersion: v1
kind: Pod
metadata:
  name: simple-webapp-color
spec:
  containers:
    - name: simple-webapp-color
      image: simple-webapp-color
      resources:
        requests:
          memory: "1Gi"
          cpu: 1
        limits:
          memory: "2Gi"
          cpu: 2
```

## Units

**CPU**: `1` is one vCPU. We can use smaller values, such as `0.1`, which is the same as `100m`. The minimum is `1m`.

**Memory**:

| Suffix | Bytes | Suffix | Bytes |
|---|---:|---|---:|
| `1G` | 1,000,000,000 | `1Gi` | 1,073,741,824 |
| `1M` | 1,000,000 | `1Mi` | 1,048,576 |
| `1k` | 1,000 | `1Ki` | 1,024 |

## When a Container Goes Over the Limit

- **CPU**: it is slowed down (throttling). It never goes over the limit
- **Memory**: it can go over for a moment, and is then killed with `OOMKilled` (out of memory)

## Which Combination to Use

By default, a container has no requests and no limits. This table assumes that nothing sets them automatically, such as a LimitRange, described below.

| Requests | Limits | CPU | Memory |
|---|---|---|---|
| No | No | One Pod can use everything and leave the others without CPU | One Pod can use everything and leave the others without memory |
| No | Yes | Requests take the value of the limits | The same |
| Yes | Yes | When CPU is short, it is shared according to the requests. A Pod cannot go over its limit, even if there is CPU to spare | The Pod can use memory up to the limit |
| Yes | No | When CPU is short, it is shared according to the requests. Otherwise, a Pod can use what is free | The Pod can use what is free, but the memory of an application cannot be slowed down like CPU. If the node runs out and cannot free enough, for example from the file cache, containers are killed or Pods evicted |

> [!tip] For CPU, requests without limits is often the best choice
> CPU that is free can be used by any Pod, and nothing is wasted. When it is short, each Pod gets a part in proportion to its request. Set requests on all the Pods: the ones without them get very little when CPU is short.

> [!note] A request is not a complete guarantee
> - **CPU**: it does not give the container its own cores. It is a weight, used when several containers want the same CPU
> - **Memory**: it is not set aside for the container. If the node runs out of memory, Pods can still be evicted or killed, starting with the ones that use more than they requested

## LimitRange: Defaults for Each Container

Sets the values of the containers that do not define them, and the minimum and maximum allowed. It applies to a namespace:

```yaml
apiVersion: v1
kind: LimitRange
metadata:
  name: cpu-resource-constraint
spec:
  limits:
    - type: Container
      default:            # limit
        cpu: 500m
      defaultRequest:     # request
        cpu: 500m
      max:
        cpu: "1"
      min:
        cpu: 100m
```

For memory, the fields are the same, with values such as `1Gi`.

> [!note]
> Creating or changing a LimitRange does not change the Pods that already exist. Its limits are checked when a Pod is created, and also when its resources are changed with a [[12 - In-place Resize of Pods|resize]].

## ResourceQuota: Total for the Namespace

Limits the **sum of the requests and limits** that the Pods of a namespace declare:

```yaml
apiVersion: v1
kind: ResourceQuota
metadata:
  name: my-resource-quota
spec:
  hard:
    requests.cpu: 4
    requests.memory: 4Gi
    limits.cpu: 10
    limits.memory: 10Gi
```

- If a new Pod, or a change to one, goes over the quota, the API refuses it with a `403 Forbidden` error
- With a quota for CPU or memory, each Pod has to declare those values, or get them from a LimitRange. Otherwise, it can be refused

> [!note] It does not measure the real use
> The quota only looks at the declared values. While the Pods run, it is still the limit of each container that counts: there is no throttling or `OOMKilled` for the namespace as a whole.

> [!tip] A Deployment with missing Pods?
> The Deployment is created, but its Pods may be refused by the quota. See the events with `kubectl describe replicaset`, and the quota with `kubectl describe resourcequota`.
