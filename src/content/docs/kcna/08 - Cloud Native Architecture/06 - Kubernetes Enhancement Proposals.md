---
title: 06 - Kubernetes Enhancement Proposals
description: "What a KEP is, what it contains, its states, and how a feature goes from alpha to stable."
---

Many people contribute to Kubernetes. A **Kubernetes Enhancement Proposal (KEP)** is a document that describes an important change, so that it can be discussed before it is implemented.

---

## Why They Exist

- Collect and document ideas
- Explain why the change is needed
- Discuss the solution in public
- Follow the feature until it is stable

Small changes, such as fixing a bug, do not need a KEP.

---

## What a KEP Contains

Each KEP has a number and a title, for example **KEP-1287: In-Place Update of Pod Resources**. The number comes from the issue in the [kubernetes/enhancements](https://github.com/kubernetes/enhancements) repository.

| Section | Content |
|---|---|
| **Summary** | A short description |
| **Motivation** | Why it is needed, with goals and what is not a goal |
| **Proposal** | The solution, with user stories (optional) and risks |
| **Design details** | How it works, the test plan and the **graduation criteria** |
| **Production readiness** | How to turn it on, turn it off and monitor it |
| **Alternatives** | Other solutions that were considered |

The graduation criteria say what is needed to go from alpha to beta, and from beta to stable.

---

## States

A KEP belongs to a **SIG**, a group that is responsible for one area. See [[07 - Kubernetes SIGs]]. The approvers chosen for the KEP decide, after a public discussion.

```mermaid
flowchart LR

A[provisional] -->|approved| B[implementable] -->|finished| C[implemented]
A --> D[rejected]
A --> E[withdrawn]
```

| State | Meaning |
|---|---|
| `provisional` | Proposed, and still being defined |
| `implementable` | Approved, and can be implemented |
| `implemented` | Finished |
| `deferred` | Nobody is working on it for now |
| `rejected` | It will not go forward |
| `withdrawn` | The authors gave up |
| `replaced` | There is a new KEP in its place |

---

## Alpha, Beta and Stable

These are the stages of the **feature**, not the states of the document:

| Stage | On by default? | Use |
|---|---|---|
| **Alpha** | No | Only for tests. It can change or disappear |
| **Beta** | Often, but not always | Well tested, but can still change |
| **Stable (GA)** | Yes | For production |

There are two different ways to turn on what is not stable yet:

| Mechanism | Controls | Where |
|---|---|---|
| **Feature gates** (`--feature-gates`) | Many of the features in alpha and beta | In each component that implements the feature, such as the API server or the kubelet |
| **API versions** (`--runtime-config`) | Which API groups and versions are available | Only in the API server |

```bash
kube-apiserver \
  --feature-gates=MyFeature=true \
  --runtime-config=example.k8s.io/v1beta1=true
```

Some features need both, and others do not have a feature gate.

> [!note]
> New APIs in beta are off by default since Kubernetes 1.24. This is about the API versions: a feature gate in beta is often on.

---

## Key Takeaways

- A KEP describes and follows an important change in Kubernetes
- The main states are `provisional`, `implementable` and `implemented`
- A feature goes through alpha, beta and stable
