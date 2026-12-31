---
title: "06 - Kubelet"
description: "The agent on every node that runs the Pods."
tags:
  - kubernetes
  - cka
---

The kubelet is the agent that runs on every node.

## What It Does

- Registers the node with the cluster, through the API server
- Starts the Pods that the scheduler assigned to its node, using the container runtime
- Continuously reports the state of the node and its Pods to the API server

## How It Is Deployed

You download the binary and run it as a service on each node.

> [!important] kubeadm does not install the kubelet
> Unlike the other components, the kubelet does not run as a Pod on a kubeadm cluster. You always have to install it yourself on every node.

This is also why it is the kubelet that starts the control plane on a kubeadm cluster: it runs the Pods it finds in `/etc/kubernetes/manifests`.

To check it on a node:

```bash
systemctl status kubelet
```
