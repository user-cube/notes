---
title: "08 - Services"
description: "What Services are for, and the three main types."
tags:
  - kubernetes
  - cka
  - networking
  - services
---

Services allow communication between the components of an application, and between the application and the outside.

| Type | What it does | Use it for |
|---|---|---|
| [[10 - ClusterIP]] | Creates an internal IP and DNS name | Communication inside the cluster |
| [[09 - NodePort]] | Opens a port on every node | Access from outside through a node |
| [[11 - LoadBalancer]] | Creates a load balancer in front of the application | Access from outside on supported cloud providers |

> [!note] The default type
> If you do not set a `type`, the Service is a ClusterIP.
