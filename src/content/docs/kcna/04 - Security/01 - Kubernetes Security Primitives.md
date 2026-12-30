---
title: 01 - Kubernetes Security Primitives
description: "The main layers of security in a cluster: nodes, the API server, communication between components, and traffic between pods."
---

Security in Kubernetes has several layers. This note is an overview, and the next ones explain each part.

---

## Protect the Nodes

If someone controls a node, they can also reach the workloads and credentials on it. With a control plane node, they can control the whole cluster.

- Do not expose the nodes to the internet
- Disable password login, and use SSH keys
- Limit who can log in

---

## Protect the API Server

Users and components manage the cluster through the **kube-apiserver**, so it is the first line of defence. Each request goes through three steps:

```mermaid
flowchart LR

R[Request] --> A[Authentication<br/>Who are you?]
A --> Z[Authorization<br/>What can you do?]
Z --> C[Admission control<br/>Is this request acceptable?]
C --> E[(etcd)]
```

| Step | Options |
|---|---|
| **Authentication** | Certificates, tokens, external identity providers, service accounts |
| **Authorization** | RBAC, ABAC, Node, Webhook |
| **Admission control** | Built-in and custom rules that can change or reject requests that create, change or delete objects |

> [!note]
> Read requests, such as `kubectl get`, do not go through admission control.

See [[02 - Authentication]] and [[06 - Authorization]].

---

## Protect the Communication

The components of the cluster communicate over **TLS**, using certificates. See [[03 - TLS Certificates]].

---

## Protect the Traffic Between Pods

By default, every pod can communicate with every other pod in the cluster. To restrict this we use [[12 - Network Policies]].

---

## Key Takeaways

- Access to a node can compromise the cluster
- A request is authenticated, then authorized, then checked by admission control if it changes something
- Components communicate over TLS
- Pods can all communicate with each other, unless a network policy restricts it
