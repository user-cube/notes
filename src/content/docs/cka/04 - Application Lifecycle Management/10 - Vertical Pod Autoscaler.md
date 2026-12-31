---
title: "10 - Vertical Pod Autoscaler"
description: "Adjust the CPU and memory of Pods automatically."
tags:
  - kubernetes
  - cka
  - autoscaling
---

If a container uses more memory than its limit, it can be killed (`OOMKilled`). The kubelet normally restarts it in the same Pod, but the problem comes back. The Vertical Pod Autoscaler (VPA) helps by adjusting the requests and limits to what the Pod really uses.

## Components

| Component | What it does |
|---|---|
| **Recommender** | Looks at the use of the Pods and recommends values |
| **Updater** | Applies the recommendations to running Pods, by evicting them or changing them in place |
| **Admission Controller** | Sets the recommended values on new Pods when they are created |

## Install It

It does not come with Kubernetes:

```bash
git clone https://github.com/kubernetes/autoscaler.git
cd autoscaler/vertical-pod-autoscaler/
./hack/vpa-up.sh
```

This installs the components and their permissions. It also needs Metrics Server.

## Create a VPA

```yaml
apiVersion: autoscaling.k8s.io/v1
kind: VerticalPodAutoscaler
metadata:
  name: webapp-vpa
spec:
  targetRef:
    apiVersion: apps/v1
    kind: Deployment
    name: simple-webapp-color
  updatePolicy:
    updateMode: "Off"
```

## Modes

| `updateMode` | What it does |
|---|---|
| `Off` | Only recommends, changes nothing |
| `Initial` | Only sets the values when Pods are created |
| `Recreate` | Also evicts running Pods, to create them again with the new values |
| `InPlaceOrRecreate` | Tries to change the running Pods. If it cannot, evicts them |

> [!note] In place does not always mean without a restart
> The Pod is the same, but its containers can restart, depending on their `resizePolicy`. See [[12 - In-place Resize of Pods]].

> [!note] `Auto`
> Older material uses the `Auto` mode. It is deprecated, and does the same as `Recreate`.

## See the Recommendations

```bash
kubectl describe vpa webapp-vpa
```

> [!warning] HPA and VPA together
> Do not use both for the same metric, CPU or memory. One changes the number of Pods and the other their size, and they work against each other.
