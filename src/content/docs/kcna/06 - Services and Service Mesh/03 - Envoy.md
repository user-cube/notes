---
title: 03 - Envoy
description: "What a proxy does, and why Envoy is used by many service meshes."
---

A **proxy** is a program that stands between the client and the application. The client connects to the proxy, and the proxy forwards the request.

```mermaid
flowchart LR

U[Client] -->|HTTPS| E

subgraph Pod
  E[Envoy proxy] -->|localhost| A[Application]
end
```

---

## Why Use a Proxy?

It handles common tasks, so that the application does not have to:

- Encryption with TLS
- Authentication
- Retries and time limits
- Load balancing
- Metrics and logs of the requests, and data for traces

---

## Envoy

**Envoy** is an open source proxy, designed for cloud native applications. It is a graduated project of the CNCF.

| Feature | Why it matters |
|---|---|
| **Runs next to the application** | It can be a sidecar, and works with applications in any language |
| **Understands HTTP and gRPC** | It can route by path or header, not only by address |
| **Changes its configuration while running** | A control plane can update many proxies through an API, with no restart |
| **Shows what is happening** | It has detailed metrics about the traffic |

Because of this, many service meshes use it, including [[06 - Istio]]. It can also be used at the entrance of the cluster, for example by some Ingress and Gateway API controllers.

> [!note]
> Not all service meshes use Envoy. Linkerd, for example, has its own proxy.

---

## Key Takeaways

- A proxy receives the requests and forwards them to the application
- Envoy often runs as a sidecar, and can be configured while it is running
- It is the base of many service meshes
