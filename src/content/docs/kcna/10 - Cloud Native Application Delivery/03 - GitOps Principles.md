---
title: 03 - GitOps Principles
description: "The four principles of OpenGitOps, and what each one means in practice."
---

**OpenGitOps** is a CNCF project that defines what GitOps is, without depending on a specific tool. It has four principles.

---

## The Four Principles

| Principle | Meaning |
|---|---|
| **Declarative** | We describe the result we want, not the steps to get there |
| **Versioned and immutable** | The desired state is stored with its complete history, and old versions do not change |
| **Pulled automatically** | Programs get the desired state from the source by themselves |
| **Continuously reconciled** | Programs compare the real state with the desired one all the time, and try to correct the differences |

---

## 1. Declarative

We write files that say "I want 3 replicas", instead of a script with commands. See [[06 - Imperative vs Declarative]].

---

## 2. Versioned and Immutable

To change something, we do not edit an old version: we create a new one, with a new commit. The old ones stay in the history.

> [!tip]
> This also applies to images. A tag such as `latest` can point to a different image tomorrow, with no change in Git. Use a specific version or, even better, the **digest** (`image@sha256:...`).

> [!note]
> Git is the most common place to store the state, but the principles do not require it. Some tools can also use an image registry, for example.

---

## 3. Pulled Automatically

After the change is approved, nobody has to apply it. The operator gets it from the repository.

This is the difference from a pipeline that sends the changes to the cluster. See [[04 - Push and Pull Deployments]].

---

## 4. Continuously Reconciled

The operator does not work only when there is a new commit. It keeps comparing:

```mermaid
flowchart LR

A[Read the desired state] --> B[Read the real state] --> C{Are they the same?}
C -->|Yes| A
C -->|No| D[Correct the cluster] --> A
```

It is the same idea as the controllers of Kubernetes. A ReplicaSet, for example, compares the number of pods with the number we asked for.

---

## Key Takeaways

- The principles are: declarative, versioned and immutable, pulled automatically, and continuously reconciled
- Storing YAML files in Git is not enough to have GitOps: an agent must apply them and correct the differences
