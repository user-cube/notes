---
title: 04 - Push and Pull Deployments
description: "The difference between sending changes to a cluster and letting the cluster get them, and the security of each model."
---

There are two ways to get a change into the cluster:

```mermaid
flowchart TB

subgraph Push
  P1[Pipeline] -->|kubectl apply| K1[Cluster]
end
subgraph Pull
  G2[(Git repository)]
  subgraph Cluster
    O2[GitOps operator] -->|applies| R2[Resources]
  end
  O2 -->|pulls| G2
end
```

---

## Push

A system **outside** the cluster, usually the CI/CD pipeline, connects to the cluster and applies the changes.

- It needs credentials with **write** access to the cluster
- The API server must be reachable from the pipeline
- It only acts when the pipeline runs, so it does not see changes made by hand

If someone gets into the CI/CD system, they can also get access to the cluster.

> [!tip]
> If you use this model, give the pipeline only the permissions it needs, in the right namespace, and use credentials that expire after a short time.

---

## Pull

An operator **inside** the cluster checks the repository regularly. When there is a change, it updates the cluster.

- The credentials of the cluster do not leave it
- The operator only needs to **read** the repository
- It corrects differences between Git and the cluster

> [!warning]
> The risk is lower, but does not disappear. Whoever can change the repository can change the cluster, so protect the main branch and require reviews. The operator also has a lot of permissions in the cluster.

---

## Comparison

| | Push | Pull |
|---|---|---|
| **Who applies** | A system outside the cluster | An operator inside the cluster |
| **Cluster credentials outside** | Yes | No |
| **Corrects changes made by hand** | No, only when the pipeline runs again | Yes, if configured |
| **When it starts** | Right after the pipeline | At the next check, or with a webhook |
| **To begin with** | Simpler | We have to install and maintain an operator |
| **Examples** | `kubectl` or `helm` in a pipeline | Argo CD, Flux |

> [!note]
> The operator can also manage other clusters from a central one. In this case, the central cluster keeps the credentials of the others.

---

## Key Takeaways

- With push, a system outside the cluster sends the changes and needs credentials
- With pull, an operator in the cluster gets them
- GitOps uses the pull model
