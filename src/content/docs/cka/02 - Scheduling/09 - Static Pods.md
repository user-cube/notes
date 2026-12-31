---
title: "09 - Static Pods"
description: "Pods that the kubelet runs by itself, without the API server."
tags:
  - kubernetes
  - cka
  - scheduling
---

The kubelet can manage a node by itself, without a control plane. It watches a folder on the node, and runs the Pods defined in the files there. These are **static Pods**.

- Add a file: the Pod is created
- Change the file: the Pod is recreated
- Remove the file: the Pod is deleted
- The container fails: the kubelet restarts it

It only works for **Pods**. The kubelet does not know Deployments, ReplicaSets or Services.

## Where the Folder Is

On kubeadm clusters, it is `/etc/kubernetes/manifests`. It is defined in one of two places:

**In the kubelet configuration file**, the most common:

```yaml
staticPodPath: /etc/kubernetes/manifests
```

**In an option of the kubelet service**, the older way:

```text
--pod-manifest-path=/etc/kubernetes/manifests
```

> [!tip] Exam tip: find the folder
> 1. Find the configuration file: `ps aux | grep kubelet`, and look for `--config`. With kubeadm, it is `/var/lib/kubelet/config.yaml`
> 2. Look for the folder: `grep staticPodPath /var/lib/kubelet/config.yaml`

## See the Static Pods

If the node has no API server, use the container runtime:

```bash
crictl ps
```

If the node is part of a cluster, they also show in `kubectl get pods`, with the **name of the node at the end**:

```text
NAME                READY   STATUS    RESTARTS   AGE
static-web-node01   1/1     Running   0          29s
```

What we see is a read-only copy. To change or delete the Pod, change the file on the node.

## What They Are For

They do not depend on the control plane, so they can run the control plane itself. This is how kubeadm starts etcd, the API server, the scheduler and the controller manager.

## Static Pods vs DaemonSets

| Static Pods | DaemonSets |
|---|---|
| Created by the kubelet | Created by the API server, through the DaemonSet controller |
| Used for the control plane components | Used for monitoring, logs and networking |
| Ignored by the scheduler | Use the default scheduler, with node affinity |
