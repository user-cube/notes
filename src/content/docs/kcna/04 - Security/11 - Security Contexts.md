---
title: 11 - Security Contexts
description: "How to choose the user, capabilities and other security settings of pods and containers."
---

A **security context** defines how a container runs: with which user, which Linux capabilities, and other restrictions. We can set it for the pod or for each container.

---

## Pod Level

The settings apply to all the containers of the pod:

```yaml
apiVersion: v1
kind: Pod
metadata:
  name: pod-level
spec:
  securityContext:
    runAsUser: 1000
    runAsGroup: 3000
  containers:
    - name: app
      image: busybox:1.36
      command: ["sleep", "3600"]
```

---

## Container Level

The settings apply only to that container. When the same setting is in both places, the value of the **container** is used:

```yaml
apiVersion: v1
kind: Pod
metadata:
  name: container-level
spec:
  securityContext:
    runAsUser: 1000
  containers:
    - name: app
      image: busybox:1.36
      command: ["sleep", "3600"]
      securityContext:
        runAsUser: 2000
```

```bash
kubectl exec container-level -- id -u
```

```
2000
```

---

## Capabilities

Linux divides the powers of `root` into **capabilities**. We can add or remove them one by one, but only at the **container** level:

```yaml
apiVersion: v1
kind: Pod
metadata:
  name: time-sync
spec:
  containers:
    - name: app
      image: busybox:1.36
      command: ["sleep", "3600"]
      securityContext:
        capabilities:
          drop: ["ALL"]
          add: ["SYS_TIME"]
```

> [!tip]
> Remove all the capabilities, and add only the ones the application needs.

---

## Common Settings

| Setting | Pod | Container | What it does |
|---|:---:|:---:|---|
| `runAsUser`, `runAsGroup` | Yes | Yes | User and group of the process |
| `runAsNonRoot` | Yes | Yes | Refuses to start the container as `root` |
| `seccompProfile` | Yes | Yes | Limits the system calls |
| `fsGroup` | Yes | No | Group used for the files in volumes that support it |
| `capabilities` | No | Yes | Adds or removes capabilities |
| `allowPrivilegeEscalation` | No | Yes | If `false`, a process cannot get more privileges than its parent |
| `readOnlyRootFilesystem` | No | Yes | The container cannot write to its own root filesystem |
| `privileged` | No | Yes | Almost full access to the node. Avoid it |

---

## Rules for a Whole Namespace

A security context is chosen by whoever writes the pod. To enforce a minimum level, Kubernetes has two parts:

- **Pod Security Standards** define the levels: `privileged` (no restrictions), `baseline` and `restricted` (the strictest)
- **Pod Security Admission** applies them to the namespaces

We choose the level with a label in the namespace:

```bash
kubectl label namespace dev pod-security.kubernetes.io/enforce=baseline
```

New pods that do not follow the rules are rejected.

---

## Key Takeaways

- For settings that exist in both places, the container replaces the pod
- Capabilities can only be set in the container
- Run containers without `root` and with few capabilities
- Pod Security Admission enforces the Pod Security Standards in a namespace
