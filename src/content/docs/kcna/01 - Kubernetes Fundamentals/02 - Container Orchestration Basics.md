---
title: 02 - Container Orchestration Basics
description: "Why running containers at scale needs an orchestrator, and what Kubernetes provides."
---

Running containers on a single host does not scale, and that host is a single point of failure. We need a group of hosts, and something to manage the containers across them.

**Orchestration** is the automated deployment, scaling and management of containers. **Kubernetes** is a container orchestration tool.

---

## Benefits

| Benefit | What it means |
|---|---|
| **High availability** | With several replicas spread across nodes, a hardware failure does not take the application down |
| **Load balancing** | Traffic is distributed across the replicas |
| **Scaling** | We can add replicas when demand grows, and nodes when the cluster runs out of resources |
| **Self-healing** | Failed containers are restarted, and lost pods can be replaced |
| **Declarative configuration** | We describe the desired state, and Kubernetes works to maintain it |

---

## How Self-Healing Works

Two different mechanisms are involved:

| Mechanism | Who does it | What happens |
|---|---|---|
| **Restart** | The kubelet | Restarts the failed container in the same pod and node, according to the pod's `restartPolicy` |
| **Replacement** | A controller, such as a ReplicaSet | Creates a new pod, possibly on another node |

> [!warning]
> A pod created directly, for example with `kubectl run`, has no controller. If its node fails, it is not created again on another node.

> [!note]
> An application can be stuck while its process is still running. Kubernetes only detects this if we configure a **liveness probe**.

---

## Key Takeaways

- An orchestrator manages containers across several hosts
- High availability depends on running more than one replica
- The kubelet restarts containers; controllers replace pods
- Kubernetes configuration describes the desired state, not the steps to reach it
