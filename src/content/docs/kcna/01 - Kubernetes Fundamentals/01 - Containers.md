---
title: 01 - Containers
description: "What containers are, how they share the host kernel, and how they compare with virtual machines and images."
---

**Containers** are isolated execution environments that share the kernel of the host operating system.

How isolated they are is configurable. In Kubernetes, for example, containers in the same Pod share the network, including the IP address and ports, and reach each other through `localhost`. See [[01 - Pods]].

---

## Operating Systems and the Kernel

An operating system has two main parts:

- **Kernel**: the layer that interacts with the hardware
- **User space**: the software that runs on top of the kernel (libraries, tools, applications)

A container image packages only the user space part. This is why an Ubuntu container can run on a Debian host: both use a Linux kernel. It is also why Linux containers need a Linux kernel to run.

On Linux, this isolation relies on two kernel features:

| Feature | What it does |
|---|---|
| **Namespaces** | Limit what a process can **see** (processes, network, mounts) |
| **cgroups** | Limit what a process can **use** (CPU, memory) |

> [!info] Containers on macOS
> macOS cannot run Linux containers natively. Tools such as Docker Desktop or Colima first start a lightweight Linux VM in the background, and the containers share the kernel of that VM. The `docker` command on macOS is only a client that talks to the daemon inside the VM.

---

## Containers vs Virtual Machines

| | Containers | Virtual machines |
|---|---|---|
| **Kernel** | Shared with the host | One per VM |
| **Isolation** | Process level | Stronger, at hardware level |
| **Size** | Usually megabytes | Usually gigabytes |
| **Startup** | Usually seconds or less | Usually slower, boots a full OS |
| **Resource usage** | Lower | Higher |

Containers let us run applications with conflicting dependencies on the same host. In practice the two are combined: we provision fewer VMs and run many containers inside each one.

---

## Containers vs Images

- An **image** is a read-only package, or template, used to create one or more containers
- A **container** is an instance created from an image. It has its own state, and can be created, running or stopped

---

## Benefits

Developers and operations work together on a single image. The same image runs consistently in development, testing and production, provided the CPU architecture and kernel are compatible.

---

## Key Takeaways

- Containers isolate processes but share the host kernel
- Virtual machines each run their own kernel, which gives stronger isolation at a higher cost
- An image is the template; a container is an instance created from it
