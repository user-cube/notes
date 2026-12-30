---
title: 04 - Container Runtime Interface
description: "What CRI and OCI are, why dockershim existed, and what its removal in Kubernetes 1.24 means."
---

Kubernetes originally worked only with Docker. As other runtimes appeared, such as rkt (now discontinued), it needed a standard way to support them. The **Container Runtime Interface (CRI)** was created for this.

CRI is a plugin interface based on gRPC. The kubelet uses it to communicate with any compatible container runtime.

---

## CRI vs OCI

| Standard | What it defines |
|---|---|
| **CRI** (Container Runtime Interface) | How the kubelet talks to the container runtime |
| **OCI** (Open Container Initiative) | Standards for containers themselves, including the image format (*image-spec*) and how containers are run (*runtime-spec*) |

---

## dockershim

Docker did not implement CRI. As it was the most used tool, Kubernetes kept supporting it through a temporary adapter called **dockershim**.

| Version | What happened |
|---|---|
| **1.20** | dockershim deprecated |
| **1.24** | dockershim removed |

> [!tip]
> Images built with Docker still work: runtimes such as containerd and CRI-O support both the Docker and OCI image formats. Removing dockershim changed how Kubernetes connects to the runtime, not which images it can run.

Clusters that need Docker Engine as their runtime can use the external `cri-dockerd` adapter.

---

## Key Takeaways

- CRI lets Kubernetes use any compatible container runtime
- OCI standardizes images and how containers are run
- dockershim was removed in Kubernetes 1.24, but images built with Docker still work
