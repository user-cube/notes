---
title: "13 - Imperative Commands"
description: "Exam tips: create resources and generate YAML quickly with kubectl."
tags:
  - kubernetes
  - cka
  - kubectl
  - exam-tips
---

Creating resources from the command line saves time in the exam. When a command does not have the option you need, use it to generate the YAML and edit the file.

> [!tip] Generate YAML without creating anything
> Add `--dry-run=client -o yaml` to the command, and `> file.yaml` to save it.

## Pods

```bash
# Create a Pod
kubectl run nginx --image=nginx

# Generate its YAML
kubectl run nginx --image=nginx --dry-run=client -o yaml
```

## Deployments

```bash
# Create a Deployment
kubectl create deployment nginx --image=nginx

# Generate its YAML
kubectl create deployment nginx --image=nginx --dry-run=client -o yaml

# Change the number of replicas
kubectl scale deployment nginx --replicas=4
```

## Services

ClusterIP:

```bash
# For an existing Pod
kubectl expose pod redis --port=6379 --name=redis-service

# From scratch
kubectl create service clusterip redis --tcp=6379:6379
```

NodePort:

```bash
# For an existing Pod
kubectl expose pod nginx --type=NodePort --port=80 --name=nginx-service

# From scratch, choosing the node port
kubectl create service nodeport nginx --tcp=80:80 --node-port=30080
```

### `expose` or `create service`?

| | `kubectl expose` | `kubectl create service` |
|---|---|---|
| **Selector** | Uses the labels of the Pod | Always `app=<service name>` |
| **Choose the node port** | Not possible | `--node-port` |

> [!warning] Check the selector
> A Pod created with `kubectl run redis` has the label `run=redis`, so a Service made with `kubectl create service clusterip redis` does not find it. `kubectl expose` is usually the safer choice. If you need a specific node port, generate the YAML with `expose` and add `nodePort` before applying it.
