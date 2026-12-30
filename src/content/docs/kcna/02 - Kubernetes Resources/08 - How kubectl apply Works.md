---
title: 08 - How kubectl apply Works
description: "How kubectl apply compares the local file, the live object and the last applied configuration to decide what to change."
---

`kubectl apply` compares three versions of the same object to decide what to change:

| Version | Where it is |
|---|---|
| **Local file** | The YAML on our machine |
| **Live object** | The object in the cluster |
| **Last applied configuration** | A copy of the file from the last `apply`, stored as JSON in an annotation of the live object |

---

## What Happens on Each Apply

```mermaid
flowchart TD

A[kubectl apply] --> B{Does the object exist?}
B -->|No| C[Create the object]
B -->|Yes| D[Compare the three versions]
D --> E[Update the live object]
C --> F[Save the file as the last applied configuration]
E --> F
```

The live object always has more fields than our file, because Kubernetes adds default values and the `status`.

---

## The Last Applied Configuration

It is an annotation in the live object:

```bash
kubectl apply view-last-applied deployment/web
```

```yaml
# part of the live object
metadata:
  annotations:
    kubectl.kubernetes.io/last-applied-configuration: |
      {"apiVersion":"apps/v1","kind":"Deployment","metadata":{"name":"web"},"spec":{"replicas":3}}
```

---

## Why Is It Needed?

Without it, `kubectl` could not know whether a field missing from our file was **removed by us** or **added by someone else**.

| Local file | Last applied | Live object | Result |
|:---:|:---:|:---:|---|
| Yes | Any | Any | The live object gets the value from the file |
| No | Yes | Yes | We removed the field, so it is **deleted** from the live object |
| No | No | Yes | It was not ours, so it **stays as it is** |

---

## Do Not Mix Both Approaches

The annotation is written by `kubectl apply`. Commands such as `create`, `replace`, `scale` or `set image` do not update it by default, so the three versions stop matching.

> [!warning]
> Choose one approach for each object. If we manage it with `apply`, we should make every change in the file.

> [!info] Server-side apply
> The process above is the *client-side* apply, the `kubectl` default. With `kubectl apply --server-side`, the API server does the comparison and records who owns each field in `metadata.managedFields` instead of using the annotation.

---

## Key Takeaways

- `kubectl apply` compares the local file, the live object and the last applied configuration
- The last applied configuration shows which fields we removed
- Mixing imperative commands with `apply` leads to unexpected results
