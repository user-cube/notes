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

The HPA gets the name of the Deployment, `myapp`. With a file:

```yaml
apiVersion: autoscaling/v2
kind: HorizontalPodAutoscaler
metadata:
  name: myapp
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

## Remove replicas from the Deployment

The file above has `replicas: 3`. That is fine to create the Deployment, but with an HPA, each `kubectl apply` of that file goes back to 3 Pods, until the HPA corrects it.

Do not just delete the line and apply: the number of Pods can drop to 1, the default, for a moment. If the Deployment was created with `kubectl apply`:

1. Run `kubectl apply edit-last-applied deployment/myapp`, remove `replicas` and save. The number of Pods does not change
2. Remove `replicas` from the file too
3. From now on, use `kubectl apply` as usual

## Check It

```bash
kubectl get hpa
kubectl describe hpa myapp
```

> [!tip] Exam tip: `<unknown>` in `TARGETS`
> Either Metrics Server is not working, or the containers have no CPU request. In the first minute, it can also be just the wait for the first metrics.
