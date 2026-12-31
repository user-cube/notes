---
title: "08 - DaemonSets"
description: "Run one copy of a Pod on each eligible node."
tags:
  - kubernetes
  - cka
  - scheduling
---

A DaemonSet is similar to a ReplicaSet, but it runs **one copy of the Pod on each eligible node**:

- When a node is added to the cluster, it gets a copy
- When a node is removed, its copy is removed too

By default, all the nodes are eligible, except the ones with taints that the Pod does not tolerate. A `nodeSelector` or node affinity in the Pod template can limit it to some nodes.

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

> [!tip] No Pod on the control plane nodes?
> This example does not run there, because of their taint. If it is needed, add a toleration in `spec.template.spec`:
>
> ```yaml
> tolerations:
>   - key: node-role.kubernetes.io/control-plane
>     operator: Exists
>     effect: NoSchedule
> ```

```bash
kubectl create -f daemonset.yaml
kubectl get daemonset
kubectl describe daemonset monitoring-daemon
```

## How It Works

- **Until version 1.12**, it set `nodeName` on each Pod, without using the scheduler
- **Since version 1.12**, it uses node affinity and the default scheduler

There is no command to create a DaemonSet. [[15 - Exam Tips]] has the quickest way.
