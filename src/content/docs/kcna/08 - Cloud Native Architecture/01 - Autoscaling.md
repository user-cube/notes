---
title: 01 - Autoscaling
description: "What autoscaling is, what an application needs to use it, and the difference between horizontal and vertical scaling."
---

**Autoscaling** changes the amount of resources automatically, according to demand. When there is more load we get more resources, and when there is less we stop paying for what we do not need.

---

## What Is Needed

- **An application prepared to scale.** For example, it does not keep the user session only in the memory of one instance
- **Monitoring and automation.** The system measures the load and acts without anyone's help
- **Both directions.** It must scale up and also scale down

---

## Horizontal and Vertical

```mermaid
flowchart LR

subgraph Horizontal
  A1[Pod] --> A2[Pod + Pod + Pod]
end
subgraph Vertical
  B1[Pod<br/>1 CPU] --> B2[Pod<br/>4 CPU]
end
```

| | Horizontal | Vertical |
|---|---|---|
| **What changes** | The number of instances | The resources of each instance |
| **Names** | Scale **out** and **in** | Scale **up** and **down** |
| **Limit** | The capacity of the cluster | The capacity of one server |
| **If an instance fails** | The others continue to work | With only one, the application stops |
| **Best for** | Applications without state | Applications that are hard to divide, such as some databases |

---

## Autoscaling in Kubernetes

| Tool | What it changes | Included in Kubernetes? |
|---|---|---|
| [[02 - Horizontal Pod Autoscaler]] | The number of pods | Yes, but it needs a source of metrics |
| [[03 - Vertical Pod Autoscaler]] | The CPU and memory of the pods | No |
| [[04 - Cluster Autoscaler]] | The number of nodes | No |
| **KEDA** | The number of pods, based on events such as messages in a queue | No |

They work at different levels, and are often used together: the first ones change the pods, and the Cluster Autoscaler makes sure that there are nodes for them.

---

## Key Takeaways

- Horizontal scaling adds instances; vertical scaling adds resources to each one
- Horizontal scaling is more flexible, and handles failures better
- Kubernetes can scale both the pods and the nodes
