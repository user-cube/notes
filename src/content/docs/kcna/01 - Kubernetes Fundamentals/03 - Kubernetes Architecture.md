---
title: 03 - Kubernetes Architecture
description: "Nodes, clusters, the control plane and worker components, and how they work together to run a pod."
---

A **node** is a physical or virtual machine with Kubernetes installed. A **cluster** is a set of nodes grouped together.

A **Pod** is the smallest unit that Kubernetes schedules. It contains one or more containers, which share the network and, when configured, volumes. See [[01 - Pods]] for more.

---

## Types of Nodes

| Type | Former name | Role |
|---|---|---|
| **Control plane** | Master | Manages the cluster |
| **Worker** | Minion | Runs our applications |

---

## Components

| Component | Usually runs on | Role |
|---|---|---|
| **kube-apiserver** | Control plane | Exposes the Kubernetes API, which users and components use to read and update cluster resources |
| **etcd** | Control plane | Distributed key-value store that holds the cluster state |
| **kube-scheduler** | Control plane | Chooses a node for each new pod |
| **kube-controller-manager** | Control plane | Detects differences between desired and actual state, and acts on them |
| **kubelet** | Every node | Agent that makes sure the pod's containers are running and healthy |
| **Container runtime** | Every node | Software that runs the containers, such as containerd or CRI-O |
| **kube-proxy** | Every node | Maintains the network rules for Services; some network plugins replace it |

> [!note]
> The scheduler only **chooses** the node. The kubelet on that node starts the pod.

---

## How They Work Together

```mermaid
sequenceDiagram

participant User as kubectl
participant API as kube-apiserver
participant ETCD as etcd
participant Sched as kube-scheduler
participant Kubelet as kubelet
participant CRI as Container runtime

User->>API: Create a pod
API->>ETCD: Store the desired state
Sched->>API: Assign the pod to a node
Kubelet->>API: See the pod assigned to its node
Kubelet->>CRI: Start the containers
Kubelet->>API: Report the status
```

Only the API server talks to etcd. The other components watch the API server for changes. When we create a Deployment instead of a single pod, the controllers create the pods first.

---

## kubectl

`kubectl` is the command-line tool used to interact with the cluster:

```bash
kubectl cluster-info              # show the cluster endpoints
kubectl get nodes                 # list the nodes
kubectl run nginx --image=nginx   # run a pod
```

---

## Key Takeaways

- The control plane manages the cluster; workers run the applications
- Users and components read and update the cluster state through the API server; traffic between applications does not go through it
- etcd holds the cluster state
- The scheduler chooses the node, and the kubelet runs the pod
