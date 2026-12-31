---
title: "08 - DaemonSets"
description: "Run one copy of a Pod on every node."
tags:
  - kubernetes
  - cka
  - scheduling
---

A DaemonSet is similar to a ReplicaSet, but it runs **one copy of the Pod on each node**:

- When a node is added to the cluster, it gets a copy
- When a node is removed, its copy is removed too

## Use Cases

- Monitoring agents
- Log collectors
- Networking: `kube-proxy` is a DaemonSet that comes with kubeadm clusters

## Definition

It is almost the same as a ReplicaSet, without `replicas`:

```yaml
apiVersion: apps/v1
kind: DaemonSet
metadata:
  name: monitoring-daemon
spec:
  selector:
    matchLabels:
      app: monitoring-agent
  template:
    metadata:
      labels:
        app: monitoring-agent
    spec:
      containers:
        - name: monitoring-agent
          image: monitoring-agent
```

```bash
kubectl create -f daemonset.yaml
kubectl get daemonset
kubectl describe daemonset monitoring-daemon
```

## How It Works

- **Until version 1.12**, it set `nodeName` on each Pod, without using the scheduler
- **Since version 1.12**, it uses node affinity and the default scheduler

There is no command to create a DaemonSet. [[15 - Exam Tips]] has the quickest way.
