---
title: "12 - Image Security"
description: "Where images come from, and how to use a private registry."
tags:
  - kubernetes
  - cka
  - security
---

## The Full Name of an Image

`image: nginx` is short for:

```text
docker.io/library/nginx
```

| Part | What it is |
|---|---|
| `docker.io` | The **registry**. Docker Hub is the default |
| `library` | The user or account. `library` has the official images, maintained by a dedicated team |
| `nginx` | The image, or repository |

## Private Registries

With Docker, we log in first and then use the full name:

```bash
docker login private-registry.io
docker run private-registry.io/apps/internal-app
```

In Kubernetes, the images are pulled on the worker nodes, which need the credentials.

**1. Save them in a Secret** of the type `docker-registry`:

```bash
kubectl create secret docker-registry regcred \
  --docker-server=private-registry.io \
  --docker-username=registry-user \
  --docker-password=registry-password \
  --docker-email=registry-user@org.com
```

**2. Use it in the Pod**, in `imagePullSecrets`:

```yaml
apiVersion: v1
kind: Pod
metadata:
  name: nginx-pod
spec:
  containers:
    - name: nginx
      image: private-registry.io/apps/internal-app
  imagePullSecrets:
    - name: regcred
```

The Secret has to be in the same namespace as the Pod.

> [!tip] `ImagePullBackOff`
> The image could not be pulled. `kubectl describe pod` shows why: normally a wrong name, or missing credentials.
