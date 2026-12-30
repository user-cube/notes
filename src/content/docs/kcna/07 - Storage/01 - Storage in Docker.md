---
title: 01 - Storage in Docker
description: "How image layers and the container layer work, what copy-on-write is, and how to keep data with volumes and bind mounts."
---

Docker keeps its data on the host, by default in `/var/lib/docker`. To understand what happens to the files of a container, we start with the layers of an image.

> [!note]
> New installations of Docker, since version 29, keep the images in the folder of containerd, `/var/lib/containerd`. The volumes stay in `/var/lib/docker/volumes`.

---

## Image Layers

An image is built in **layers**. Each instruction that changes files, such as `RUN` or `COPY`, creates a new one:

```dockerfile
FROM python:3.13-slim
RUN apt-get update && apt-get install -y curl
RUN pip install flask
COPY app.py /opt/app.py
ENTRYPOINT ["python", "/opt/app.py"]
```

| Instruction | Result |
|---|---|
| `FROM` | The layers of the base image |
| `RUN apt-get` | Layer with the system packages |
| `RUN pip` | Layer with the Python packages |
| `COPY` | Layer with our code |
| `ENTRYPOINT` | Only changes the settings of the image, with no files |

---

## Shared Layers

A second image can start in the same way:

```dockerfile
FROM python:3.13-slim
RUN apt-get update && apt-get install -y curl
RUN pip install flask
COPY other.py /opt/other.py
ENTRYPOINT ["python", "/opt/other.py"]
```

The first three instructions are the same, so Docker uses the **cache** instead of building them again. The build is faster, and the shared layers are only stored once.

> [!tip]
> When a layer changes, all the ones after it are built again. Put what changes most, usually the code, at the end.

---

## Container Layer

The layers of the image are **read-only**. When we create a container, Docker adds a layer on top where the container can write:

```mermaid
flowchart TB

C[Container layer<br/>read and write] --> L3[Our code]
subgraph Image - read only
  L3 --> L2[Python packages]
  L2 --> L1[System packages]
  L1 --> L0[Base image]
end
```

This layer is deleted when the container is **removed**. If the container only stops, the data is still there when it starts again.

---

## Copy-on-Write

If the container changes a file of the image, Docker first **copies** the file to the container layer, and changes the copy. The image stays the same, so many containers can use it at the same time.

This is called **copy-on-write**.

---

## Keep the Data

To keep data after the container is removed, we store it outside the container layer:

| | Volume | Bind mount |
|---|---|---|
| **Where the data is** | In a folder managed by Docker | In any folder of the host |
| **Best for** | Data of applications, such as databases | Sharing files with the host, such as code or configuration |

### Volume

```bash
docker volume create data_volume

docker run -d -e MYSQL_ROOT_PASSWORD=example \
  -v data_volume:/var/lib/mysql mysql:8.4
```

If the volume does not exist, Docker creates it automatically.

### Bind Mount

We use a path of the host instead of a name:

```bash
docker run -d -e MYSQL_ROOT_PASSWORD=example \
  -v /data/mysql:/var/lib/mysql mysql:8.4
```

---

## `-v` or `--mount`

Both work. `--mount` is longer, but clearer, and is the one that Docker recommends:

```bash
docker run -d -e MYSQL_ROOT_PASSWORD=example \
  --mount type=bind,source=/data/mysql,target=/var/lib/mysql mysql:8.4
```

> [!note]
> In a bind mount, if the folder does not exist on the host, `-v` creates it, but `--mount` gives an error.

---

## Storage Drivers

The **storage driver** manages the layers and the copy-on-write. Docker chooses one according to the system.

| Driver | Status |
|---|---|
| `overlay2` | The usual one on Linux before version 29 |
| `btrfs`, `zfs` | For hosts that use these file systems |
| `vfs` | For tests: it has no copy-on-write |
| `aufs`, `overlay`, `devicemapper` | Old, already removed from Docker |

> [!note]
> In new installations, since version 29, this work is done by the **snapshotters** of containerd, such as `overlayfs`. The idea of layers and copy-on-write is the same.

Storage drivers do not manage volumes. That is the job of the [[02 - Docker Volume Drivers|volume drivers]].

---

## Key Takeaways

- The layers of an image are read-only, and can be shared
- What a container writes is lost when the container is removed
- Volumes and bind mounts keep the data outside the container
