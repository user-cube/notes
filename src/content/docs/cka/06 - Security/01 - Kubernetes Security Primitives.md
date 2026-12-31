---
title: "01 - Kubernetes Security Primitives"
description: "The layers that protect a cluster: nodes, API, communication and network."
tags:
  - kubernetes
  - cka
  - security
---

## Nodes

If someone gets into the nodes, they get into the cluster:

- Access with a password should be off: only SSH keys
- Nodes should not be reachable from the internet

## The API Server

It is the **first line of defence** of Kubernetes, because all the access to the API goes through it. We have to define two things:

| Question | How it is answered |
|---|---|
| **Who can access?** (authentication) | Certificates, tokens, external providers through OIDC, service accounts |
| **What can they do?** (authorization) | RBAC, ABAC, Node Authorization, Webhook |

See [[02 - Authentication]] and [[08 - Authorization]].

## Communication Between Components

All the communication between the components of the cluster is protected with TLS certificates. See [[03 - TLS Certificates]].

## Communication Between Pods

By default, all the Pods can reach each other. To restrict this, use [[14 - Network Policies]].
