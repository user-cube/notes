---
title: 05 - Docker vs containerd
description: "How Docker, containerd and runc relate, and when to use ctr, nerdctl and crictl."
---

**Docker** is a full platform, not just a runtime. It includes a CLI, an API, image builds, volumes, authentication and security features. Underneath, it uses **containerd** to manage containers.

---

## How They Relate

```mermaid
flowchart LR

CLI[docker CLI] --> Dockerd[dockerd] --> Containerd[containerd]
Kubelet[kubelet] -->|CRI| Containerd
Containerd --> Runc[runc] --> Container[Container]
```

- **containerd** manages the container lifecycle and images
- **runc** is the low-level runtime that creates the containers

containerd supports CRI and can be installed without Docker. Kubernetes can therefore use it directly, without the extra Docker layer. See [[04 - Container Runtime Interface]].

---

## CLI Tools

| Tool | Comes from | Works with | Use it for |
|---|---|---|---|
| **ctr** | containerd, included | containerd | Low-level debugging |
| **nerdctl** | containerd project, installed separately | containerd | General use, with Docker-like commands |
| **crictl** | Kubernetes project, installed separately | Any CRI runtime | Debugging containers on a node |

### nerdctl

nerdctl supports most Docker commands and Docker Compose. It also supports optional features, some of which need extra components:

| Feature | What it needs |
|---|---|
| Lazy pulling of images | A compatible snapshotter, such as stargz |
| Peer-to-peer image distribution | IPFS |
| Image signing and verification | An external tool, such as Cosign |
| containerd namespaces | Nothing extra. Kubernetes uses the one called `k8s.io` |

### crictl

```bash
crictl ps                # list containers
crictl pods              # list pods
crictl logs <id>         # show container logs
crictl exec -it <id> sh  # open a shell in a container
```

> [!warning]
> Use crictl for inspection, not for creating containers. The kubelet does not know about pods created with it and will eventually delete them.

---

## Key Takeaways

- Docker uses containerd, and containerd uses runc
- Kubernetes can use containerd directly through CRI
- Use nerdctl for general work, crictl to debug a node, and ctr only for low-level debugging
