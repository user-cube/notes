---
title: 02 - Sidecars
description: "What sidecar containers do, what they share with the main container, and how to define them."
---

A **sidecar** is an additional container that supports the main container of a pod. The application does its job, and the sidecar takes care of a different task.

---

## What They Share

| Resource | Shared? |
|---|---|
| **Network** | Yes. They have the same IP address, and communicate through `localhost` |
| **Volumes** | Only those that are mounted in both containers |
| **Life of the pod** | Yes. They are created on the same node, and removed together |
| **Image** | No. Each one has its own, and can be updated separately |

---

## Common Uses

- **Proxy**: encryption, authentication and retries, without changing the application
- **Logs**: collect the logs of the application and send them to another system
- **Configuration**: download or update files that the application uses

---

## Define a Sidecar

Kubernetes has its own type of sidecar: an **init container** with `restartPolicy: Always`.

```yaml
apiVersion: v1
kind: Pod
metadata:
  name: web
spec:
  volumes:
    - name: logs
      emptyDir: {}
  initContainers:
    - name: log-reader              # sidecar
      image: busybox:1.36
      restartPolicy: Always
      command: ["sh", "-c", "tail -F /logs/access.log"]
      volumeMounts:
        - name: logs
          mountPath: /logs
  containers:
    - name: web                     # main container
      image: nginx:1.27
      volumeMounts:
        - name: logs
          mountPath: /var/log/nginx
```

It is also possible to add the sidecar as another item in `containers`, which was the only way in older versions. The difference is in the order:

| | In `containers` | In `initContainers`, with `restartPolicy: Always` |
|---|---|---|
| **Start** | No guaranteed order | Before the main container |
| **End** | At the same time | After the main container |
| **In a Job** | Keeps the Job from finishing | The Job can finish |

> [!note]
> This type of sidecar is on by default since Kubernetes 1.29, and stable since 1.33.

---

## Key Takeaways

- A sidecar adds a feature to the application without changing its code
- It shares the network of the pod, and the volumes that both containers mount
- Service meshes often use a proxy as a sidecar. See [[05 - Service Mesh]]
