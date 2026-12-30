---
title: 05 - Service Mesh
description: "What a service mesh is, the difference between the data plane and the control plane, and what it offers."
---

A **service mesh** is a layer of the infrastructure that manages the communication between services, without changing their code.

---

## Architecture

```mermaid
flowchart TB

CP[Control plane] -.->|configuration<br/>and certificates| E1
CP -.->|configuration<br/>and certificates| E2

subgraph Pod A
  A1[Application] --> E1[Proxy]
end
subgraph Pod B
  E2[Proxy] --> A2[Application]
end

E1 ==>|mTLS| E2
```

| Part | What it does |
|---|---|
| **Data plane** | The proxies. The traffic between services goes through them |
| **Control plane** | Configures the proxies and gives them certificates |

> [!warning]
> The traffic of the applications does **not** go through the control plane. If it stops, the existing proxies continue to work **for some time**, with the last configuration they received.
>
> But new pods may not get their configuration, the proxies do not learn about new addresses, and the certificates are not renewed. When they expire, the mTLS connections fail.

---

## What It Offers

| Area | Features |
|---|---|
| **Traffic** | Retries, time limits, and splitting the traffic between versions |
| **Security** | Encryption and identity with mTLS, and rules about who can call each service |
| **Observability** | Metrics and logs of the requests between services, and data for traces |
| **Service discovery** | Knows the available instances, checks their health and distributes the traffic |

> [!note]
> **Traces** need help from the application. The proxies record each request, but cannot know which outgoing request was caused by which incoming one. The application, or a library it uses, has to copy the trace headers, such as `traceparent`, from one to the other. Without this, the trace is divided into separate pieces.

---

## mTLS

With normal TLS, only the server proves who it is. With **mutual TLS (mTLS)**, both sides do:

| | TLS | mTLS |
|---|:---:|:---:|
| Encrypts the traffic | Yes | Yes |
| The client checks the server | Yes | Yes |
| The server checks the client | No | Yes |

The mesh creates and renews the certificates automatically.

---

## Without Sidecars

A proxy in each pod uses CPU and memory, and adds some delay. Some meshes can work without sidecars, with proxies shared by the pods of a node. Istio calls this **ambient mode**, and Cilium also has a mesh without sidecars.

---

## Do We Need One?

A service mesh is one more system to install, update and understand. It makes sense when there are many services and we need these features in all of them. For a few services, a [[12 - Network Policies|network policy]] and a good library may be enough.

Examples of service meshes: **Istio**, **Linkerd**, **Consul** and **Cilium**.

---

## Key Takeaways

- A service mesh manages the communication between services outside their code. Complete traces are an exception
- The data plane carries the traffic; the control plane configures the proxies
- With mTLS, both sides of the connection prove who they are
