---
title: 08 - Open Standards
description: "Why open standards matter, the three OCI specifications, and the standards used in Kubernetes."
---

An **open standard** is a specification, protocol or format that is public and that anyone can implement.

---

## Why They Matter

| Benefit | Meaning |
|---|---|
| **Interoperability** | Tools from different companies work together |
| **Portability** | We can move an application to another environment more easily |
| **Vendor neutrality** | We do not depend on only one company |
| **Innovation** | Products compete on quality, because it is easier to change |

> [!note]
> **Open standard** and **open source** are different. The first is about the specification, and the second about the code. Many cloud native projects are both.

---

## Open Container Initiative

In the early years of containers, there was a risk that each tool would use its own format. The **Open Container Initiative (OCI)** was created in 2015, by Docker and other companies, to avoid this. It is part of the Linux Foundation.

It has three specifications:

| Specification | Defines |
|---|---|
| **Image** | The format of an image: layers, configuration and manifest |
| **Runtime** | How to run a container from an unpacked image (**filesystem bundle**) |
| **Distribution** | The API used to push and pull images from a registry |

```mermaid
flowchart TB

B[Build<br/>Docker, Buildah] -->|Image spec| I[Image]
I -->|Distribution spec| R[Registry]
R -->|Distribution spec| N[containerd, CRI-O]
N -->|Runtime spec| C[runc runs the container]
```

This is why an image built with Docker works in a cluster that uses containerd or CRI-O.

> [!warning]
> **OCI** and **CRI** are not the same. The CRI is the interface between the kubelet and the container runtime, and belongs to Kubernetes. See [[04 - Container Runtime Interface]].

---

## Standards in Kubernetes

| Area | Standard | Examples of implementations |
|---|---|---|
| **Runtime** | CRI | containerd, CRI-O |
| **Networking** | CNI | Calico, Cilium |
| **Storage** | CSI | Drivers for Amazon EBS, Ceph |
| **Incoming traffic and service mesh** | Gateway API | Istio, Envoy Gateway |

> [!note]
> Older material mentions the **Service Mesh Interface (SMI)** as the standard for service meshes. The project was archived in 2023, and the Gateway API now covers this area.

Other cloud native standards:

- **OpenTelemetry**: how to collect and send metrics, logs and traces
- **CloudEvents**: a common format for events

---

## Key Takeaways

- Open standards let us combine and change tools
- The OCI defines the image, runtime and distribution specifications
- Kubernetes uses CRI for runtimes, CNI for networking and CSI for storage
