---
title: "05 - Kube Scheduler"
description: "How Kubernetes decides which node each Pod goes to."
tags:
  - kubernetes
  - cka
  - scheduling
---

The kube-scheduler decides **which Pod goes to which node**. It does not start the Pod: that is the job of the [[06 - Kubelet|kubelet]].

## How It Picks a Node

1. **Filter**: removes the nodes that are not compatible, for example those without enough CPU or memory
2. **Rank**: scores the remaining nodes with a priority function and picks the best one

```mermaid
flowchart LR
    A["4 nodes"] -->|Filter| B["2 compatible nodes"] -->|Rank| C["Best node"]
```

The scheduler can be customised, and you can also write your own.

## How It Is Deployed

| Setup | How it runs | Where the configuration is |
|---|---|---|
| **kubeadm** | As a Pod in `kube-system` | `/etc/kubernetes/manifests/kube-scheduler.yaml` |
| **Manual** | You download the binary and run it as a service | The service file, for example in `/etc/systemd/system/` |
