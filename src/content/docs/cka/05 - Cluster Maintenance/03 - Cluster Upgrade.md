---
title: "03 - Cluster Upgrade"
description: "Upgrade a kubeadm cluster, one node at a time."
tags:
  - kubernetes
  - cka
  - maintenance
  - kubeadm
---

## Which Versions Can Work Together

The components do not all need the same version, but **none can be newer than the API server**. `kubectl` is the exception.

| Component | Versions allowed | With the API server on 1.37 |
|---|---|---|
| `kube-controller-manager`, `kube-scheduler` | Up to 1 older | 1.37, 1.36 |
| `kubelet`, `kube-proxy` | Up to 3 older | 1.37 to 1.34 |
| `kubectl` | 1 newer or 1 older | 1.38 to 1.36 |

This is what makes it possible to upgrade without stopping everything.

> [!warning] With several API servers
> The table assumes that they all have the same version. During an upgrade they do not, and the other components have to be compatible with **all of them**. With API servers on 1.36 and 1.37, a kubelet cannot be on 1.37 yet. Upgrade all the API servers before the kubelets.

> [!important] One minor version at a time
> To go from 1.35 to 1.37, upgrade to 1.36 first.

## The Order

1. **Control plane nodes**, one at a time. If there is only one, the API is not available for a moment: `kubectl` does not work and failed Pods are not replaced, but the applications keep running
2. **Worker nodes**, in one of these ways:

| Strategy | Downtime |
|---|---|
| All at the same time | Yes |
| One at a time, moving the Pods to the others | Can be avoided |
| Add new nodes with the new version, move the Pods, and remove the old ones | Can be avoided. Common in the cloud |

To avoid downtime, the applications need several replicas, space on the other nodes, and storage that can move with them.

How to upgrade depends on how the cluster was created. These steps are for **kubeadm**, on Ubuntu or Debian.

## Before You Start

The package repository is different for each minor version. On **every node**, change the version in `/etc/apt/sources.list.d/kubernetes.list`, and then see which ones are available:

```bash
sudo apt-get update
sudo apt-cache madison kubeadm
```

## Upgrade the First Control Plane Node

**1. Upgrade kubeadm**:

```bash
sudo apt-mark unhold kubeadm
sudo apt-get install -y kubeadm='1.37.0-*'
sudo apt-mark hold kubeadm
```

**2. See what is going to change.** It also says that the kubelet has to be upgraded by hand:

```bash
sudo kubeadm upgrade plan
```

**3. Upgrade the control plane**:

```bash
sudo kubeadm upgrade apply v1.37.0
```

**4. Upgrade the kubelet and kubectl**:

```bash
kubectl drain controlplane --ignore-daemonsets

sudo apt-mark unhold kubelet kubectl
sudo apt-get install -y kubelet='1.37.0-*' kubectl='1.37.0-*'
sudo apt-mark hold kubelet kubectl

sudo systemctl daemon-reload
sudo systemctl restart kubelet

kubectl uncordon controlplane
```

### With Several Control Plane Nodes

1. Do steps 1 to 3 on the first node
2. On each of the others, upgrade kubeadm and run `sudo kubeadm upgrade node`, instead of `upgrade apply`
3. When all the API servers have the new version, do step 4 on each node, one at a time

## Upgrade Each Worker Node

**1. On the control plane**, move the Pods:

```bash
kubectl drain node01 --ignore-daemonsets
```

**2. On the worker node**, upgrade kubeadm, the configuration and the kubelet:

```bash
sudo apt-mark unhold kubeadm kubelet kubectl
sudo apt-get install -y kubeadm='1.37.0-*'
sudo kubeadm upgrade node
sudo apt-get install -y kubelet='1.37.0-*' kubectl='1.37.0-*'
sudo apt-mark hold kubeadm kubelet kubectl

sudo systemctl daemon-reload
sudo systemctl restart kubelet
```

**3. On the control plane**, make the node available and check the version:

```bash
kubectl uncordon node01
kubectl get nodes
```

> [!note]
> `kubectl get nodes` shows the version of the **kubelet**. After `kubeadm upgrade apply`, it still shows the old one until the kubelet is upgraded.

> [!tip] Exam tip: check which node you are on
> `kubectl drain` and `uncordon` run where `kubectl` is configured, and `apt-get` runs on the node you are upgrading. Forgetting to connect with `ssh`, or to `exit`, is an easy mistake.
