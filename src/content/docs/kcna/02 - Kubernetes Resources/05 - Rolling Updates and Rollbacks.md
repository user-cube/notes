---
title: 05 - Rolling Updates and Rollbacks
description: "How Deployment rollouts and revisions work, the Recreate and RollingUpdate strategies, and how to roll back."
---

Creating a Deployment starts a **rollout**. Each later change to the pod template, such as a new image, starts another one.

Each rollout has a new **revision**, which lets us track the changes and roll back if needed. The Deployment creates a ReplicaSet for the new template, or reuses an old one if it has the same template.

> [!note]
> Only changes to the pod template start a rollout. Changing the number of replicas does not.

---

## Deployment Strategies

| | Recreate | RollingUpdate |
|---|---|---|
| **How it works** | Removes all the old pods, then creates the new ones | Replaces the pods gradually |
| **Downtime** | Yes | No, if `maxUnavailable` keeps enough pods available and the new pods become ready |
| **Default** | No | Yes |

Two fields control the pace of a rolling update:

| Field | Meaning | Default |
|---|---|:---:|
| `maxUnavailable` | How many of the desired pods can be unavailable during the update | 25%, rounded down |
| `maxSurge` | How many extra pods can be created during the update | 25%, rounded up |

A pod can be running and still be **unavailable**, for example if its readiness probe fails.

With 3 replicas, 25% is 0.75. The defaults become `maxUnavailable: 0` and `maxSurge: 1`: Kubernetes creates a new pod first, and only removes an old one when the new one is available.

```yaml
# part of deployment.yaml
spec:
  strategy:
    type: RollingUpdate
    rollingUpdate:
      maxUnavailable: 1
      maxSurge: 1
```

> [!tip]
> Add a **readiness probe** to the containers. Without one, Kubernetes treats a pod as ready as soon as its containers start, even if the application is not yet able to answer.

---

## Update a Deployment

The recommended way is to change the file and apply it:

```bash
kubectl apply -f deployment.yaml
```

We can also change the image directly. The format is `<container-name>=<image>`:

```bash
kubectl set image deployment/web nginx=nginx:1.28
```

```
deployment.apps/web image updated
```

> [!warning]
> `kubectl set image` does not change our file, which becomes out of date.

---

## Follow the Rollout

```bash
kubectl rollout status deployment/web
```

```
Waiting for deployment "web" rollout to finish: 1 out of 3 new replicas have been updated...
Waiting for deployment "web" rollout to finish: 2 out of 3 new replicas have been updated...
Waiting for deployment "web" rollout to finish: 1 old replicas are pending termination...
deployment "web" successfully rolled out
```

In a simple update there are two active ReplicaSets: the old one scales down while the new one scales up. There can be more if we start another update before the first one ends. At the end, the old one stays with 0 pods, ready for a rollback:

```bash
kubectl get replicasets
```

```
NAME             DESIRED   CURRENT   READY   AGE
web-7c5ddbdf54   0         0         0       10m
web-6b9f8c7d5f   3         3         3       1m
```

---

## History and Rollback

```bash
kubectl rollout history deployment/web
```

```
deployment.apps/web
REVISION  CHANGE-CAUSE
1         <none>
2         <none>
```

> [!tip]
> To fill in `CHANGE-CAUSE`, add an annotation after each change:
>
> ```bash
> kubectl annotate deployment/web kubernetes.io/change-cause="Update nginx to 1.28"
> ```

Return to the previous revision:

```bash
kubectl rollout undo deployment/web
```

```
deployment.apps/web rolled back
```

Or to a specific one:

```bash
kubectl rollout undo deployment/web --to-revision=1
```

> [!note]
> A rollback only restores the **pod template**. The number of replicas and the other Deployment settings stay as they are.

The pods of the new ReplicaSet are gradually removed, and the old ReplicaSet scales up again. The rollback also gets a new revision number. Kubernetes keeps the last 10 old ReplicaSets by default (`revisionHistoryLimit`).

---

## Command Summary

| Action | Command |
|---|---|
| Create | `kubectl create -f deployment.yaml` |
| List | `kubectl get deployments` |
| Update | `kubectl apply -f deployment.yaml` |
| Change the image | `kubectl set image deployment/web nginx=nginx:1.28` |
| Status | `kubectl rollout status deployment/web` |
| History | `kubectl rollout history deployment/web` |
| Pause and resume | `kubectl rollout pause deployment/web`, `kubectl rollout resume deployment/web` |
| Roll back | `kubectl rollout undo deployment/web` |

---

## Key Takeaways

- A change to the pod template starts a rollout and a new revision, with a new or reused ReplicaSet
- RollingUpdate is the default strategy; Recreate causes downtime
- `kubectl rollout undo` restores the pod template of a previous revision
