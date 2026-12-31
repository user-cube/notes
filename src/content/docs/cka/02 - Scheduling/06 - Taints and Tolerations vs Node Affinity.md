---
title: "06 - Taints and Tolerations vs Node Affinity"
description: "Why dedicated nodes need both."
tags:
  - kubernetes
  - cka
  - scheduling
---

**The goal**: we have a blue node, a red node and a green node, and some others. Each coloured node only runs the Pods of its colour, and those Pods only run there.

| Solution | Other Pods stay out of our nodes | Our Pods stay out of the other nodes |
|---|:---:|:---:|
| Taints and tolerations | Yes | No |
| Node affinity | No | Yes |
| **Both** | **Yes** | **Yes** |

## How to Combine Them

1. Add a **taint** to each node with its colour, so that other Pods cannot go there
2. Add the matching **toleration** to the Pods of that colour
3. Add a **label** to the node, and **node affinity** to the Pods, so that they only go to the node of their colour
