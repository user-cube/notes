---
title: 03 - Vertical Pod Autoscaler
description: "How the VPA recommends and changes the CPU and memory of pods, its components, and its update modes."
---

It is hard to know how much CPU and memory a container needs. With too little memory, it can be stopped (`OOMKilled`). With too little CPU, it becomes slow. With too much of both, we waste resources.

The **Vertical Pod Autoscaler (VPA)** watches the real usage and adjusts these values.

---

## Components

| Component | What it does |
|---|---|
| **Recommender** | Calculates the recommended resources, based on usage |
| **Updater** | Finds pods with values far from the recommended ones, and updates them |
| **Admission Controller** | Sets the recommended values when a pod is created |

```mermaid
flowchart LR

M[Metrics Server] --> R[Recommender]
R -->|recommendation| V[VPA object]
V --> U[Updater]
V --> A[Admission Controller]
U -->|updates or evicts| P[Existing pods]
A -->|sets the resources| N[New pods]
```

---

## Install

The VPA is **not** included in Kubernetes. It also needs the Metrics Server.

```bash
git clone https://github.com/kubernetes/autoscaler.git
cd autoscaler/vertical-pod-autoscaler
./hack/vpa-up.sh
```

This creates the three components, the CRDs and the permissions (RBAC).

```bash
kubectl get pods -n kube-system | grep vpa
```

```
vpa-admission-controller-7b8f9c6d5-4xk2p   1/1   Running   0   1m
vpa-recommender-6c9d8b7f4-m7t9q            1/1   Running   0   1m
vpa-updater-5d6f7c8b9-z3w8r                1/1   Running   0   1m
```

---

## Create a VPA

```yaml
# vpa.yaml
apiVersion: autoscaling.k8s.io/v1
kind: VerticalPodAutoscaler
metadata:
  name: web
spec:
  targetRef:
    apiVersion: apps/v1
    kind: Deployment
    name: web
  updatePolicy:
    updateMode: "Off"
  resourcePolicy:
    containerPolicies:
      - containerName: "*"
        minAllowed:
          cpu: 100m
          memory: 128Mi
        maxAllowed:
          cpu: "2"
          memory: 2Gi
```

`minAllowed` and `maxAllowed` limit the recommendations.

---

## Update Modes

| Mode | New pods | Existing pods |
|---|---|---|
| `Off` | No changes | No changes. It only recommends |
| `Initial` | Get the recommended values | No changes |
| `Recreate` | Get the recommended values | Are removed and created again |
| `InPlaceOrRecreate` | Get the recommended values | Are updated without being recreated. If this is not possible, they can be removed and created again |
| `Auto` | Deprecated: the same as `Recreate` | |

> [!tip]
> Start with `Off`. We can see the recommendations with no risk, and set the values ourselves.

---

## Update Without Recreating the Pod

In the past, the resources of a pod could not be changed: it had to be recreated. Kubernetes can now change them in a running pod (**in-place resize**):

| Version | State |
|---|---|
| 1.27 | Alpha |
| 1.33 | Beta, on by default |
| 1.35 | Stable |

This is a feature of Kubernetes, and the VPA uses it in the mode `InPlaceOrRecreate`.

---

## See the Recommendations

```bash
kubectl describe vpa web
```

```
Recommendation:
  Container Recommendations:
    Container Name:  web
    Lower Bound:
      Cpu:     100m
      Memory:  262144k
    Target:
      Cpu:     250m
      Memory:  350Mi
    Upper Bound:
      Cpu:     800m
      Memory:  900Mi
```

`Target` is the recommended value. When the values of a pod are outside the two bounds, it becomes a **candidate** for an update. Whether it is updated depends on:

- **The mode**: with `Off`, as in our example, or `Initial`, existing pods are never changed
- **Safety checks**: for example, the minimum number of replicas and the PodDisruptionBudgets

---

## HPA and VPA Together

> [!warning]
> Do not use both with the **same metric**, CPU or memory, on the same application. The VPA changes the `requests`, and the HPA uses them to calculate the percentage, so they affect each other.

They can be used together if the HPA uses another metric, such as requests per second.

---

## Key Takeaways

- The VPA adjusts the CPU and memory of the pods
- It has three components, and must be installed separately
- `Off` only recommends, `Initial` changes new pods, and `Recreate` replaces the existing ones
