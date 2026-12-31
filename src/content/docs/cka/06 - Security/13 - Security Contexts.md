---
title: "13 - Security Contexts"
description: "Choose the user and the capabilities of a container."
tags:
  - kubernetes
  - cka
  - security
---

A security context defines how a container runs: with which user, and with which Linux capabilities.

It can be set in two places:

| Where | Applies to |
|---|---|
| **Pod** | All its containers |
| **Container** | Only that one |

If the same field is set in both, **the container wins**. This is for each field: if the Pod sets `runAsUser` and `runAsGroup`, and the container only sets `runAsUser`, the group of the Pod still applies.

## In the Pod

```yaml
apiVersion: v1
kind: Pod
metadata:
  name: web-pod
spec:
  securityContext:
    runAsUser: 1000
  containers:
    - name: ubuntu
      image: ubuntu
      command: ["sleep", "3600"]
```

## In the Container

```yaml
apiVersion: v1
kind: Pod
metadata:
  name: web-pod
spec:
  containers:
    - name: ubuntu
      image: ubuntu
      command: ["sleep", "3600"]
      securityContext:
        runAsUser: 1000
        capabilities:
          add: ["MAC_ADMIN"]
```

> [!warning]
> `capabilities` only exists in the container, **not in the Pod**.

> [!tip] Check the user of a container
> `kubectl exec web-pod -- id`
