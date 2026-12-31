---
title: "12 - In-place Resize of Pods"
description: "Change the CPU and memory of a Pod without creating it again."
tags:
  - kubernetes
  - cka
  - autoscaling
---

Changing the resources of a Deployment replaces its Pods with new ones. With in-place resize, we can change the CPU and memory of a Pod **that is running**.

| Version | State |
|---|---|
| 1.27 | Alpha. It had to be turned on with the `InPlacePodVerticalScaling` feature gate |
| 1.33 | Beta, on by default |
| 1.35 | Stable |

## Change the Resources

It is done on the Pod, through the `resize` subresource:

```bash
kubectl patch pod my-app --subresource resize --patch \
  '{"spec":{"containers":[{"name":"my-app","resources":{"requests":{"cpu":"800m"},"limits":{"cpu":"800m"}}}]}}'
```

> [!warning]
> Changing the resources in the Deployment still replaces the Pods.

## Resize Policy

`resizePolicy` says if the container has to restart when each resource changes:

```yaml
apiVersion: v1
kind: Pod
metadata:
  name: my-app
spec:
  containers:
    - name: my-app
      image: nginx
      resizePolicy:
        - resourceName: cpu
          restartPolicy: NotRequired
        - resourceName: memory
          restartPolicy: RestartContainer
      resources:
        requests:
          cpu: 500m
          memory: 256Mi
        limits:
          cpu: 500m
          memory: 512Mi
```

- `NotRequired` (default): change it without restarting
- `RestartContainer`: restart the container. Useful for applications that only read the available memory when they start

## Check It

```bash
kubectl get pod my-app -o yaml
```

If the node does not have enough resources, the Pod keeps the old values and shows the condition `PodResizePending`:

- `Deferred`: not possible now, the kubelet tries again later
- `Infeasible`: not possible on this node
