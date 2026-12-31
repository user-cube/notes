---
title: "01 - Rolling Updates and Rollbacks"
description: "How Deployments are updated, and how to go back to an earlier version."
tags:
  - kubernetes
  - cka
  - deployments
---

Creating a Deployment starts a **rollout**, and each rollout creates a **revision**. This lets us go back to an earlier one.

There is only a new rollout when the **Pod template** changes (`spec.template`), such as the image or the environment variables. Changing the number of replicas does not create a revision.

## Follow a Rollout

```bash
# Is it finished?
kubectl rollout status deployment/myapp

# List the revisions
kubectl rollout history deployment/myapp
```

## Strategies

| Strategy | How it works | Downtime |
|---|---|---|
| `RollingUpdate` (default) | Replaces the Pods little by little | Can be avoided |
| `Recreate` | Deletes all the Pods, and then creates the new ones | Yes |

> [!note] A rolling update does not guarantee zero downtime
> It also needs:
>
> - Enough replicas, and values of `maxUnavailable` and `maxSurge` that keep some available
> - A **readiness probe**, so that new Pods only receive traffic when they are ready
> - An application that ends its requests before it stops, and that works with both versions running

## Update

```bash
# Change the image from the command line
kubectl set image deployment/myapp nginx=nginx:1.28

# Or change the file and apply it
kubectl apply -f deployment.yaml
```

In the first command, `nginx=` is the name of the container.

> [!warning]
> `kubectl set image` does not change your file. If you apply the file again later, the old image comes back.

## What Happens Behind the Scenes

A Deployment creates a ReplicaSet, which creates the Pods. In an update, it creates a **new ReplicaSet**, adds Pods there, and removes them from the old one little by little. If there is already a ReplicaSet with the same template, from an earlier revision, it uses that one.

```mermaid
flowchart LR
    D["Deployment"] --> R1["Old ReplicaSet<br/>5 → 0 Pods"]
    D --> R2["New ReplicaSet<br/>0 → 5 Pods"]
```

The old ReplicaSet is kept with 0 Pods, so that we can go back to it. By default, the last 10 are kept (`revisionHistoryLimit`).

## Roll Back

```bash
# To the previous revision
kubectl rollout undo deployment/myapp

# To a certain revision
kubectl rollout undo deployment/myapp --to-revision=2
```

It is another rollout, with the old Pod template: the old ReplicaSet gets **new Pods**, and the Pods of the current one are deleted. It creates a new revision.

> [!note]
> Only the Pod template goes back. Other settings of the Deployment, such as the number of replicas, stay as they are.
