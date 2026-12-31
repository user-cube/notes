---
title: "09 - Horizontal Pod Autoscaler"
description: "Change the number of Pods automatically, based on metrics."
tags:
  - kubernetes
  - cka
  - autoscaling
---

The Horizontal Pod Autoscaler (HPA) is a controller that changes the number of Pods of a Deployment:

- When the load goes up, it adds Pods
- When the load goes down, it removes them

For CPU and memory, it uses the metrics from [[01 - Monitor Cluster Components|Metrics Server]], which has to be installed.

## Requests Are Required

The percentage of use is calculated from the **request**. Without requests, the HPA does not work with percentages:

```yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: myapp
spec:
  replicas: 3
  selector:
    matchLabels:
      app: myapp
  template:
    metadata:
      labels:
        app: myapp
    spec:
      containers:
        - name: myapp
          image: myapp:latest
          resources:
            requests:
              cpu: 200m
            limits:
              cpu: 500m
```

## Create an HPA

From the command line:

```bash
kubectl autoscale deployment myapp --cpu=50% --min=1 --max=10
```

> [!note]
> Older versions of `kubectl` use `--cpu-percent=50`.

With a file:

```yaml
apiVersion: autoscaling/v2
kind: HorizontalPodAutoscaler
metadata:
  name: myapp-hpa
spec:
  scaleTargetRef:
    apiVersion: apps/v1
    kind: Deployment
    name: myapp
  minReplicas: 1
  maxReplicas: 10
  metrics:
    - type: Resource
      resource:
        name: cpu
        target:
          type: Utilization
          averageUtilization: 50
```

## Check It

```bash
kubectl get hpa
kubectl describe hpa myapp-hpa
```

> [!tip] Exam tip: `<unknown>` in `TARGETS`
> Either Metrics Server is not working, or the containers have no CPU request. In the first minute, it can also be just the wait for the first metrics.
