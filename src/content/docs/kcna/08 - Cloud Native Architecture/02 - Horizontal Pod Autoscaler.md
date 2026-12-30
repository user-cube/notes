---
title: 02 - Horizontal Pod Autoscaler
description: "How the HPA changes the number of pods, how it calculates it, and what it needs to work."
---

The **Horizontal Pod Autoscaler (HPA)** changes the number of pods according to the load. It is a controller, included in Kubernetes.

It works with objects that have replicas, such as Deployments and StatefulSets. It does not work with DaemonSets.

---

## How It Works

```mermaid
flowchart LR

P[Pods] -->|usage| M[Metrics Server]
M --> H[HPA]
H -->|changes the replicas| D[Deployment]
D --> P
```

By default, every 15 seconds the HPA:

1. Reads the metrics
2. Calculates how many pods are needed
3. Changes the number of replicas of the Deployment

---

## Requirements

- For CPU and memory, the cluster needs the **Metrics Server**, which is not always installed
- To use percentages, the containers need `requests`, because the percentage is calculated from them. See [[06 - Resource Requests and Limits]]

> [!note]
> The HPA can also use other metrics, such as requests per second. For those it needs another component, such as the Prometheus Adapter or KEDA.

---

## Create an HPA

```yaml
# hpa.yaml
apiVersion: autoscaling/v2
kind: HorizontalPodAutoscaler
metadata:
  name: web
spec:
  scaleTargetRef:
    apiVersion: apps/v1
    kind: Deployment
    name: web
  minReplicas: 2
  maxReplicas: 10
  metrics:
    - type: Resource
      resource:
        name: cpu
        target:
          type: Utilization
          averageUtilization: 50
```

This keeps the average CPU usage close to 50% of the `requests`, with 2 to 10 pods.

The same, without a file:

```bash
kubectl autoscale deployment web --cpu-percent=50 --min=2 --max=10
```

> [!note]
> Newer versions of `kubectl` use `--cpu=50%`, and `--cpu-percent` is deprecated.

---

## See the Result

```bash
kubectl get hpa
```

```
NAME   REFERENCE        TARGETS        MINPODS   MAXPODS   REPLICAS   AGE
web    Deployment/web   cpu: 80%/50%   2         10        4          5m
```

`TARGETS` shows the current value and the target.

> [!tip]
> If it shows `<unknown>`, the Metrics Server is probably not working, or the containers do not have `requests`. `kubectl describe hpa web` shows the reason.

---

## The Calculation

```
new replicas = round up (current replicas × current value ÷ target)
```

With 4 pods at 80% and a target of 50%: `4 × 80 ÷ 50 = 6.4`, so we get **7** pods.

This is the simple case, where all the pods are ready and have metrics. The final number can be different:

- If the value is very close to the target, nothing changes
- If some pods have no metrics or are not ready yet, the HPA is more careful, and changes less
- The result always stays between the minimum and the maximum, and the scaling policies (`behavior`) can limit how fast it changes
- To reduce the pods, it uses the highest number calculated in the last 5 minutes, by default. This avoids removing pods too early

> [!warning]
> With an HPA, do not set `replicas` in the file of the Deployment. Each `kubectl apply` would change the number back.

---

## Scale to Zero

The HPA normally keeps at least one pod. Going down to zero is a more recent feature, and does not work with CPU or memory only: without pods, there is no usage to measure. **KEDA** and **Knative** are common options for this.

---

## Key Takeaways

- The HPA changes the number of pods, between a minimum and a maximum
- For CPU and memory, it needs the Metrics Server
- To use percentages, the containers must have `requests`
