---
title: "07 - Kube Proxy"
description: "How traffic sent to a Service reaches its Pods."
tags:
  - kubernetes
  - cka
  - networking
---

Every Pod can reach every other Pod through the Pod network, which is set up by a CNI plugin. But Pod IPs change, so we put a **Service** in front of them.

A Service does not join the Pod network, because it is not a real thing: it has no container, no network interface and no process listening. This is where kube-proxy comes in.

## What It Does

kube-proxy is a process that runs on **every node** of the cluster:

1. It watches Services and **EndpointSlices**, which list the Pods behind each Service
2. It keeps the forwarding rules on its node up to date as either of them changes

This is how the rules follow the Pods: when one is replaced, or stops being ready, its EndpointSlice changes and kube-proxy updates the rules.

> [!tip] Service not responding?
> Check that it has Pods behind it: `kubectl get endpointslices -l kubernetes.io/service-name=<service>`

```mermaid
flowchart LR
    A["Pod"] -->|Service IP| B["iptables rules on the node"] -->|Pod IP| C["Target Pod"]
```

It uses `iptables` rules by default on Linux. It also supports `nftables`, and `ipvs`, which is deprecated since Kubernetes 1.35.

> [!note] kube-proxy is optional
> Some network plugins implement Services themselves, such as Cilium when configured to replace kube-proxy. Those clusters do not need it.

## How It Is Deployed

| Setup | How it runs |
|---|---|
| **kubeadm** | As a DaemonSet in `kube-system`, so there is one Pod on each node |
| **Manual** | You download the binary and run it as a service |

```bash
kubectl get daemonset kube-proxy -n kube-system
```
