---
title: 07 - Installing Istio
description: "How to install Istio with istioctl or Helm, check the installation, and add applications to the mesh."
---

There are two common ways to install Istio:

| Method | When to use it |
|---|---|
| **istioctl** | Tests and simple installations. It checks the configuration before installing |
| **Helm** | When we already manage other applications with Helm or GitOps |

> [!note]
> Older material also mentions an **operator** that runs in the cluster. It was deprecated in version 1.23 and removed after that.

---

## With istioctl

```bash
istioctl install --set profile=demo -y
```

A **profile** is a set of options for a type of installation:

| Profile | istiod | Ingress gateway | Egress gateway | Use |
|---|:---:|:---:|:---:|---|
| `default` | Yes | Yes | No | Starting point for production |
| `demo` | Yes | Yes | Yes | Tests, with low resources |
| `minimal` | Yes | No | No | Only the control plane |
| `ambient` | Yes | No | No | Mode without sidecars |

- The **ingress gateway** receives traffic from outside the mesh
- The **egress gateway** controls the traffic that leaves it

---

## With Helm

```bash
helm repo add istio https://istio-release.storage.googleapis.com/charts
helm repo update

helm install istio-base istio/base -n istio-system --create-namespace   # CRDs
helm install istiod istio/istiod -n istio-system --wait                 # control plane
```

The gateways are installed separately, with the chart `istio/gateway`.

These commands prepare the cluster for **sidecar mode**. For the other one, see [Ambient Mode](#ambient-mode).

---

## Check the Installation

```bash
kubectl get deployments,services -n istio-system
```

Example with the `demo` profile:

```
NAME                                   READY   UP-TO-DATE   AVAILABLE   AGE
deployment.apps/istio-egressgateway    1/1     1            1           2m
deployment.apps/istio-ingressgateway   1/1     1            1           2m
deployment.apps/istiod                 1/1     1            1           2m

NAME                           TYPE           CLUSTER-IP      EXTERNAL-IP    PORT(S)                      AGE
service/istio-egressgateway    ClusterIP      10.96.101.12    <none>         80/TCP,443/TCP               2m
service/istio-ingressgateway   LoadBalancer   10.96.87.41     203.0.113.20   80:31380/TCP,443:31390/TCP   2m
service/istiod                 ClusterIP      10.96.155.200   <none>         15010/TCP,15012/TCP,...      2m
```

The CRDs of Istio:

```bash
kubectl get crds | grep istio.io
```

---

## Add an Application to the Mesh (Sidecar Mode)

Istio can add the sidecar automatically. We turn this on with a label in the namespace:

```bash
kubectl label namespace default istio-injection=enabled
```

> [!warning]
> The sidecar is only added when a pod is **created**. For the pods that already exist, restart the Deployment:
>
> ```bash
> kubectl rollout restart deployment web
> ```

The pods now have two containers, the application and `istio-proxy`:

```bash
kubectl get pods
```

```
NAME                   READY   STATUS    RESTARTS   AGE
web-6d8f7c9b5d-k2x9p   2/2     Running   0          20s
```

---

## Ambient Mode

This is an **alternative** to the steps above. The cluster needs two more components, **Istio CNI** and **ztunnel**, which the `ambient` profile installs:

```bash
istioctl install --set profile=ambient -y
```

Then we add the namespace to the mesh, with a different label:

```bash
kubectl label namespace default istio.io/dataplane-mode=ambient
```

The pods do not get a sidecar, and do not need to be restarted.

> [!warning]
> The label alone does not install ambient mode. Also, a namespace should have only one of the two labels. To remove the sidecar one:
>
> ```bash
> kubectl label namespace default istio-injection-
> ```
>
> Pods that already have a sidecar keep it until they are created again.

---

## Find Problems

```bash
istioctl analyze           # look for configuration errors
istioctl proxy-status      # check if the proxies are up to date
```

```
✔ No validation issues found when analyzing namespace: default.
```

---

## Key Takeaways

- Istio is installed with `istioctl` or Helm
- The control plane, istiod, runs in the `istio-system` namespace
- The label `istio-injection=enabled` turns on the sidecars in a namespace, but only for new pods
- Ambient mode needs its own installation and a different label. Do not use both labels in the same namespace
- `istioctl analyze` finds configuration errors
