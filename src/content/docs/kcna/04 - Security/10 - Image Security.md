---
title: 10 - Image Security
description: "How image names work, how to pull from private registries, and how to be sure which image is running."
---

A container is only as safe as its image. We need to know where it comes from, and which version is running.

---

## Image Names

When we write only `nginx`, the other parts get default values:

```
image: nginx

docker.io  /  library  /  nginx  :  latest
│             │           │         │
│             │           │         └─ tag
│             │           └─ repository
│             └─ user or organization
└─ registry
```

`library` is where Docker Hub keeps the **Docker Official Images**, which are reviewed by a dedicated team.

> [!note]
> The default registry depends on the container runtime. It is usually Docker Hub, but writing the full name avoids doubts.

---

## Private Registries

The kubelet asks the container runtime to pull the image, and passes it the credentials of the registry. We store them in a `docker-registry` Secret:

```bash
kubectl create secret docker-registry registry-credentials \
  --docker-server=registry.example.com \
  --docker-username=<user> \
  --docker-password=<password>
```

> [!warning]
> A password written in a command stays in the shell history.

Then we use the Secret in the pod:

```yaml
apiVersion: v1
kind: Pod
metadata:
  name: private-app
spec:
  imagePullSecrets:
    - name: registry-credentials
  containers:
    - name: app
      image: registry.example.com/team/app:1.0.0
```

The Secret must be in the **same namespace** as the pod.

> [!tip]
> If we add `imagePullSecrets` to a service account, new pods that use it get the credentials automatically.

---

## Pull Errors

```bash
kubectl get pods
```

```
NAME          READY   STATUS             RESTARTS   AGE
private-app   0/1     ImagePullBackOff   0          1m
```

`ErrImagePull` and `ImagePullBackOff` mean that the image could not be pulled. The most common causes are a wrong name or tag, missing credentials, or no access to the registry. The events in `kubectl describe pod` show which one.

---

## When Is the Image Pulled?

It is defined by `imagePullPolicy`:

| Policy | Behaviour | Default when |
|---|---|---|
| `Always` | Checks the registry every time the container starts, and only downloads what is missing | The tag is `latest`, or there is no tag |
| `IfNotPresent` | Only pulls if the image is not on the node | There is another tag, or a digest |
| `Never` | Never pulls | |

> [!warning]
> The default is chosen when the object is **created**, and does not change if we change the tag later. A Deployment created with `nginx:1.27` gets `IfNotPresent`, and keeps it even if we change the image to `nginx:latest`.

---

## Good Practices

- Use images from sources we trust, and keep them small
- Do not use `latest`: we do not know which version is running
- For a guarantee, use the **digest**, which always points to the same content: `nginx@sha256:<digest>`
- Scan the images for known vulnerabilities

---

## Key Takeaways

- `nginx` usually means `docker.io/library/nginx:latest`
- Credentials for private registries go in a `docker-registry` Secret, used in `imagePullSecrets`
- A tag can change; a digest cannot
