---
title: "04 - Kube Controller Manager"
description: "The process that runs the controllers and keeps the cluster in the desired state."
tags:
  - kubernetes
  - cka
---

The kube-controller-manager runs the many controllers of Kubernetes, the "brain" behind most of what the cluster does.

A **controller** is a process that constantly watches the state of the system, through the API server, and works to bring it to the desired state. This is called **reconciliation**.

## Node Controller

Watches the nodes and reacts when one stops responding.

| Step | Default |
|---|---|
| Checks the state of each node | Every 5 seconds |
| Marks a node as unreachable when its heartbeats stop | After 50 seconds |
| Pods on that node are evicted | Normally after another 300 seconds (5 minutes) |

### Where the 5 Minutes Come From

They are not a fixed timer of the Node Controller:

1. When a node fails, it gets a taint such as `node.kubernetes.io/unreachable` or `node.kubernetes.io/not-ready`
2. By default, Kubernetes gives Pods a toleration of 300 seconds for these two taints
3. When the toleration expires, the Pod is evicted

You can change the time in each Pod, with `tolerationSeconds`. Some Pods tolerate these taints forever, such as the ones created by a DaemonSet, so they are not evicted.

> [!note] Who evicts the Pods
> Since Kubernetes 1.29, this is the job of the `taint-eviction-controller`, which is separate from the controller that adds the taints. Both run inside the kube-controller-manager.

Evicted Pods are not moved. If a controller such as a ReplicaSet manages them, it creates new ones on healthy nodes.

> [!warning] 40 or 50 seconds?
> Older material says 40 seconds. That was the default of `--node-monitor-grace-period` in earlier versions; it is now 50 seconds.

## Replication Controller

Watches the replicas and makes sure the right number of Pods is always running. If one dies, it creates another.

## Choosing Which Controllers Run

There are many more controllers, for Deployments, Jobs, namespaces and so on. All of them are part of the same process.

The `--controllers` option sets which ones are enabled. The default, `*`, enables all except a few that are off by default, such as `bootstrap-signer-controller`.

```text
--controllers=*,-ttl-controller
```

A `-` before the name turns that controller off.

## How It Is Deployed

| Setup | How it runs | Where the configuration is |
|---|---|---|
| **kubeadm** | As a Pod in `kube-system` | `/etc/kubernetes/manifests/kube-controller-manager.yaml` |
| **Manual** | You download the binary and run it as a service | The service file, for example in `/etc/systemd/system/` |
