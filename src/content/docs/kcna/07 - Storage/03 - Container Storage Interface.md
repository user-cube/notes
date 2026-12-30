---
title: 03 - Container Storage Interface
description: "What CSI defines, how Kubernetes uses it to create and delete volumes, and how it relates to CRI and CNI."
---

The **Container Storage Interface (CSI)** is a standard that defines how an orchestrator and a storage system work together. A company that sells storage writes one driver, and it works with any orchestrator that supports CSI.

It is not only for Kubernetes.

---

## Three Interfaces

Kubernetes uses standards to work with different solutions:

| Interface | For | Examples |
|---|---|---|
| **CRI** | Container runtimes | containerd, CRI-O |
| **CNI** | Networking | Calico, Cilium |
| **CSI** | Storage | Drivers for Amazon EBS, Google Persistent Disk, Ceph |

See [[04 - Container Runtime Interface]] and [[03 - Container Network Interface]].

> [!note]
> CRI was created for Kubernetes. CNI and CSI are independent standards.

---

## How It Works

CSI defines a group of **RPCs** (Remote Procedure Calls). The orchestrator calls them, and the driver does the work in the storage system:

| RPC | What the driver does |
|---|---|
| `CreateVolume` | Creates the volume |
| `ControllerPublishVolume` | Attaches it to a node |
| `NodePublishVolume` | Makes it available to the pod |
| `DeleteVolume` | Deletes the volume |

There are other RPCs, for example to detach volumes, change their size or create snapshots. Each driver only implements some of the optional ones.

```mermaid
sequenceDiagram

participant K as Kubernetes
participant D as CSI driver
participant S as Storage system

Note over K,S: A claim asks for a new volume
K->>D: CreateVolume (name, size)
D->>S: Create the disk
S-->>D: Disk ready
D-->>K: Volume ID
Note over K,S: A pod uses the volume
K->>D: ControllerPublishVolume
K->>D: NodePublishVolume
Note over K,S: The volume is no longer needed
K->>D: DeleteVolume
D->>S: Delete the disk
```

---

## In a Cluster

A CSI driver is installed like any other application. It usually has two parts:

| Part | Usually runs as | Purpose |
|---|---|---|
| **Controller** | Deployment | Creates, deletes and attaches volumes |
| **Node** | DaemonSet | Mounts the volumes on each node |

To see the installed drivers:

```bash
kubectl get csidrivers
```

```
NAME              ATTACHREQUIRED   PODINFOONMOUNT   STORAGECAPACITY   TOKENREQUESTS   REQUIRESREPUBLISH   MODES        AGE
ebs.csi.aws.com   true             false            false             <unset>         false               Persistent   12d
```

> [!note]
> In the past, the code for each storage system was part of Kubernetes itself (**in-tree**). Most of it has moved to CSI drivers, which can be updated separately.

---

## Key Takeaways

- CSI connects orchestrators to storage systems
- The orchestrator calls RPCs such as `CreateVolume`, and the driver implements them
- CRI is for runtimes, CNI for networking, and CSI for storage
