---
title: "08 - Autoscaling"
description: "The ways to adjust resources to demand."
tags:
  - kubernetes
  - cka
  - autoscaling
---

Autoscaling adjusts the resources to the demand, automatically. It needs three things:

1. The application is designed to scale
2. The system can monitor the load and react by itself
3. It works in both directions: scale up and scale down

## Horizontal and Vertical

| | Horizontal | Vertical |
|---|---|---|
| **What it does** | Adds more instances | Gives more resources to the same instance |
| **Limit** | More flexible | The maximum size of the server |
| **If one instance fails** | The others keep working | The application stops |

## In Kubernetes

| | Horizontal | Vertical |
|---|---|---|
| **Pods** | [[09 - Horizontal Pod Autoscaler]] | [[10 - Vertical Pod Autoscaler]] |
| **Nodes** | [[11 - Cluster Autoscaler]] | Not common: the node has to be replaced |

> [!tip] More detail
> The [[kubernetes-autoscaling/01 - Foundations/01 - Introduction|Kubernetes Autoscaling book]] covers all of these in depth.
