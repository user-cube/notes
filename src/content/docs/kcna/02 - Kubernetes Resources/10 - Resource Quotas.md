---
title: 10 - Resource Quotas
description: "How to limit the resources a namespace can use, and what happens when the limit is reached."
---

A **ResourceQuota** limits the total resources that a namespace can use. It prevents one team or application from using the whole cluster.

---

## Definition

```yaml
# compute-quota.yaml
apiVersion: v1
kind: ResourceQuota
metadata:
  name: compute-quota
  namespace: dev
spec:
  hard:
    pods: "10"
    requests.cpu: "4"
    requests.memory: 5Gi
    limits.cpu: "10"
    limits.memory: 10Gi
```

| Field | What it limits |
|---|---|
| `pods` | Number of pods that have not finished |
| `requests.cpu`, `requests.memory` | Sum of what the pods **reserve** |
| `limits.cpu`, `limits.memory` | Sum of the **maximum** the pods can use |

---

## Apply and Check

```bash
kubectl apply -f compute-quota.yaml
kubectl describe resourcequota compute-quota -n dev
```

```
Name:            compute-quota
Namespace:       dev
Resource         Used   Hard
--------         ----   ----
limits.cpu       500m   10
limits.memory    256Mi  10Gi
pods             1      10
requests.cpu     250m   4
requests.memory  128Mi  5Gi
```

---

## Pods Need Values for the Limited Resources

When a quota limits CPU or memory, each new pod needs a value for the **same fields** that the quota limits:

| The quota limits | The pod needs |
|---|---|
| `requests.cpu` | A CPU request |
| `limits.cpu` | A CPU limit |
| `requests.memory` | A memory request |
| `limits.memory` | A memory limit |

These values can be written in the pod or filled in by default:

- If the pod only has a limit, Kubernetes uses it as the request
- A **LimitRange** can set default requests and limits for the namespace

The quota above limits all four fields, so this pod declares them all:

```yaml
apiVersion: v1
kind: Pod
metadata:
  name: nginx
  namespace: dev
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

A pod with missing values, or one that goes over the quota, is rejected with a `Forbidden` error.

> [!warning]
> When the pods come from a Deployment, the Deployment is still created but its pods are missing. The error appears in the events of the ReplicaSet: `kubectl describe replicaset -n dev`.

---

## Key Takeaways

- A ResourceQuota limits the total resources of a namespace
- Pods need a value, declared or set by default, for each CPU and memory field that the quota limits
- Creating or reducing a quota does not remove existing pods
- The quota is checked when resources are created or updated, including when a pod is resized to use more
