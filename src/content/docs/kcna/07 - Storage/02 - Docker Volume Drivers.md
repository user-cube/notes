---
title: 02 - Docker Volume Drivers
description: "What volume drivers do, how they differ from storage drivers, and how to choose one."
---

A **volume driver** decides where the data of a volume is stored. By default, Docker uses `local`, which keeps it on the host.

> [!note]
> The `local` driver can also use a network file system, such as NFS or CIFS, if we configure it with options (`--opt`). For this, no plugin is needed.

---

## Storage Driver or Volume Driver?

The names are similar, but they do different things:

| | Storage driver | Volume driver |
|---|---|---|
| **Manages** | The layers of images and containers | Volumes |
| **Example** | `overlay2` | `local` |
| **When the container is removed** | The container layer is lost | The data stays |

---

## Other Drivers

With a plugin, a volume can be stored in other systems, for example in the disks of a cloud provider. The data is then available even if the host fails.

We choose the driver when we create the container:

```bash
docker run -d --name mysql -e MYSQL_ROOT_PASSWORD=example \
  --mount type=volume,source=ebs-vol,target=/var/lib/mysql,volume-driver=rexray/ebs \
  mysql:8.4
```

Or when we create the volume:

```bash
docker volume create --driver rexray/ebs ebs-vol
```

In this example, the data is stored in an Amazon EBS disk.

> [!note]
> The plugin has to be installed first. REX-Ray is common in courses, but is no longer actively developed.

To see the driver of each volume:

```bash
docker volume ls
```

```
DRIVER              VOLUME NAME
local               data_volume
rexray/ebs:latest   ebs-vol
```

---

## And in Kubernetes?

Kubernetes does not use these plugins. It has its own way to connect to storage systems, the [[03 - Container Storage Interface]].

---

## Key Takeaways

- Volume drivers manage volumes; storage drivers manage layers
- The default driver, `local`, keeps the data on the host, unless we configure it to use a network file system
- Plugins can store volumes in other systems
