---
title: "02 - Kubernetes Releases"
description: "How versions work, and which components share them."
tags:
  - kubernetes
  - cka
  - maintenance
---

Kubernetes versions have three parts, such as **v1.37.2**:

| Part | Example | What it has |
|---|---|---|
| Major | `1` | Has not changed since 2015 |
| Minor | `37` | New features, a few times a year |
| Patch | `2` | Fixes, more often |

To see the version of each node: `kubectl get nodes`.

## Alpha, Beta and Stable

New features go through these stages:

| Stage | On by default |
|---|---|
| **Alpha** | No |
| **Beta** | Usually yes. New beta **APIs** are off by default since version 1.24 |
| **Stable** (GA) | Yes |

## Which Components Share the Version

| Same release as Kubernetes | Separate projects, with their own versions |
|---|---|
| `kube-apiserver` | etcd |
| `kube-controller-manager` | CoreDNS |
| `kube-scheduler` | |
| `kubelet` | |
| `kube-proxy` | |
| `kubectl` | |

The notes of each Kubernetes release say which versions of etcd and CoreDNS it supports.
