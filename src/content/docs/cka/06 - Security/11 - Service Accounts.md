---
title: "11 - Service Accounts"
description: "Identities for the applications that use the Kubernetes API."
tags:
  - kubernetes
  - cka
  - security
---

Service accounts are used by **machines**: they are the identity of an application, for example a dashboard that lists the Pods. Each one can get tokens, which identify it in the API.

## The Default Service Account

Every namespace has a service account called `default`:

```bash
kubectl get serviceaccount
```

A Pod uses it if we do not choose another. A token is mounted in the Pod as a file, in a **projected volume**. To see where, look for `Mounts` in:

```bash
kubectl describe pod <pod-name>
```

The token is short-lived: the kubelet renews it, and it stops working when the Pod is deleted.

The `default` account has very few permissions. If the application needs more, create one just for it.

## Create a Service Account

```bash
kubectl create serviceaccount dashboard-sa
```

Or with a file:

```yaml
apiVersion: v1
kind: ServiceAccount
metadata:
  name: dashboard-sa
  namespace: default
```

It starts with no extra permissions. Give them with [[09 - Role-Based Access Control|RBAC]]:

```bash
kubectl create rolebinding dashboard-binding \
  --role=developer --serviceaccount=default:dashboard-sa
```

## Use It in a Pod

```yaml
apiVersion: v1
kind: Pod
metadata:
  name: my-kubernetes-dashboard
spec:
  serviceAccountName: dashboard-sa
  containers:
    - name: my-kubernetes-dashboard
      image: my-kubernetes-dashboard
```

It cannot be changed in a Pod that already exists. In a Deployment it can, because the Pods are replaced:

```bash
kubectl set serviceaccount deployment/my-dashboard dashboard-sa
```

## Do Not Mount the Token

If the application does not use the API, turn it off, in the service account or in the `spec` of the Pod:

```yaml
automountServiceAccountToken: false
```

If it is set in both, the Pod wins.

## Create a Token for Outside the Cluster

```bash
kubectl create token dashboard-sa
```

- It is shown in the terminal, and is not stored in a Secret
- It lasts **1 hour** by default. To ask for another: `--duration 2h`. The server decides, and can give a different one
- It is sent as a Bearer token: `--header "Authorization: Bearer <token>"`

> [!note] Before version 1.24
> Kubernetes created a Secret with a token that never expired for each service account. It no longer does.
