---
title: 02 - GitOps
description: "How GitOps uses a Git repository to manage a cluster, and the differences between Argo CD, Flux and Jenkins X."
---

With **GitOps**, a Git repository describes how the cluster should be. To change the cluster, we change the files in the repository, and a program applies them.

---

## How It Works

```mermaid
flowchart LR

A[Change the files] --> B[Pull request] --> C[Review] --> D[Merge]
D --> G[(Git repository)]
O[GitOps operator] -->|pulls| G
O -->|applies| K[Cluster]
```

1. We change the files and open a **pull request**
2. The team reviews and approves it
3. After the merge, the **GitOps operator** in the cluster sees the change
4. The operator applies it

Nobody needs to run `kubectl apply` by hand.

---

## Differences Between Git and the Cluster

If someone changes the cluster by hand, it no longer matches Git. This is called **drift**.

The operator compares the two all the time and, if it is configured for that, changes the cluster back to what is in Git. This is called **reconciliation**.

> [!warning]
> The correction goes from Git to the cluster. A change made by hand in the cluster is not saved in Git, and can be lost.

---

## Advantages

- **History**: Git shows who changed what, when and why
- **Review**: changes are approved before they are applied
- **Going back**: we undo the commit
- **Recovery**: we can create the configuration of the cluster again from Git

> [!note]
> Git has the configuration, not the data. Databases and volumes still need backups.

> [!warning]
> Do not put passwords in Git without encryption. Common solutions are **Sealed Secrets**, **SOPS** and the **External Secrets Operator**.

---

## Tools

| | Argo CD | Flux | Jenkins X |
|---|---|---|---|
| **Focus** | Deployment with GitOps | Deployment with GitOps | The whole process, from build to deployment |
| **Web interface** | Included | Not the main focus: it is mostly used with the command line | Limited |
| **How it is built** | One application with several components | A group of small controllers | Several open source tools, such as Tekton |
| **Complexity** | Medium | Medium | Higher |
| **CNCF** | Graduated | Graduated | No, it belongs to the Continuous Delivery Foundation |

Argo CD and Flux run in the cluster, use the pull model, and work with several repositories and namespaces.

> [!note]
> The first version of Flux only worked with one repository. This changed in version 2, but older material still mentions this limit.

> [!warning]
> **Jenkins** and **Jenkins X** are different projects. Jenkins is a general automation server, and is not a GitOps tool.

---

## Before the Examples

- Argo CD or Flux must already be installed in the cluster, because the examples use their CRDs
- The `shop` namespace must exist. Argo CD can create it, with the option `CreateNamespace=true`. With Flux, we create it before, or include its file in the repository

---

## Example with Argo CD

```yaml
apiVersion: argoproj.io/v1alpha1
kind: Application
metadata:
  name: shop
  namespace: argocd
spec:
  project: default
  source:
    repoURL: https://github.com/example/shop-config.git
    targetRevision: main
    path: production
  destination:
    server: https://kubernetes.default.svc
    namespace: shop
  syncPolicy:
    automated:
      prune: true
      selfHeal: true
    syncOptions:
      - CreateNamespace=true
```

| Field | Meaning |
|---|---|
| `source` | Where the files are |
| `destination` | Which cluster and namespace to change |
| `automated` | Apply the changes in Git automatically |
| `prune` | Delete from the cluster what was removed from Git |
| `selfHeal` | Undo changes made by hand in the cluster |
| `CreateNamespace=true` | Create the namespace of `destination` if it does not exist |

> [!note]
> `prune` and `selfHeal` are off by default.

---

## Example with Flux

```yaml
apiVersion: source.toolkit.fluxcd.io/v1
kind: GitRepository
metadata:
  name: shop
  namespace: flux-system
spec:
  interval: 1m
  url: https://github.com/example/shop-config.git
  ref:
    branch: main
---
apiVersion: kustomize.toolkit.fluxcd.io/v1
kind: Kustomization
metadata:
  name: shop
  namespace: flux-system
spec:
  interval: 10m
  sourceRef:
    kind: GitRepository
    name: shop
  path: ./production
  prune: true
  targetNamespace: shop
```

The first object says where the repository is, and the second what to apply. `targetNamespace` chooses the namespace, but does not create it.

---

## Key Takeaways

- In GitOps, Git describes how the cluster should be
- An operator pulls the changes and corrects the differences
- Argo CD and Flux are the most common tools
