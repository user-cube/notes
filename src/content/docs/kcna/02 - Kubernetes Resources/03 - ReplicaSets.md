---
title: 03 - ReplicaSets
description: "How ReplicationControllers and ReplicaSets keep pods running, how labels and selectors work, and how to scale."
---

For high availability we usually need more than one instance of an application. A **ReplicaSet** keeps the number of pods we ask for running at all times.

It is useful even with a single replica: if the pod is deleted or its node fails, a new one is created.

> [!note]
> The ReplicaSet only controls **how many** pods exist. Distributing traffic between them is the job of a **Service**.

---

## ReplicationController vs ReplicaSet

| | ReplicationController | ReplicaSet |
|---|---|---|
| **Status** | Older, replaced by the ReplicaSet | Current |
| **apiVersion** | `v1` | `apps/v1` |
| **`selector`** | Optional, defaults to the labels of the pod template | Required |
| **Selector type** | Exact match only | `matchLabels` and `matchExpressions` |

Both have a `template` in their `spec`, which holds the definition of the pods to create.

---

## ReplicationController

```yaml
# replication-controller.yaml
apiVersion: v1
kind: ReplicationController
metadata:
  name: web-rc
spec:
  replicas: 3
  template:
    metadata:
      labels:
        app: web-rc
    spec:
      containers:
        - name: nginx
          image: nginx:1.27
```

```bash
kubectl create -f replication-controller.yaml
kubectl get replicationcontroller
```

```
NAME     DESIRED   CURRENT   READY   AGE
web-rc   3         3         3       20s
```

The names of the pods start with the name of the controller that created them:

```bash
kubectl get pods
```

```
NAME           READY   STATUS    RESTARTS   AGE
web-rc-4k7xz   1/1     Running   0          20s
web-rc-9mv2d   1/1     Running   0          20s
web-rc-tq8wl   1/1     Running   0          20s
```

---

## ReplicaSet

```yaml
# replicaset.yaml
apiVersion: apps/v1
kind: ReplicaSet
metadata:
  name: web-rs
spec:
  replicas: 3
  selector:
    matchLabels:
      app: web
  template:
    metadata:
      labels:
        app: web
    spec:
      containers:
        - name: nginx
          image: nginx:1.27
```

```bash
kubectl create -f replicaset.yaml
kubectl get replicaset
```

```
NAME     DESIRED   CURRENT   READY   AGE
web-rs   3         3         3       15s
```

---

## Labels and Selectors

**Labels** are key-value pairs attached to objects. **Selectors** filter objects by their labels.

A ReplicaSet uses its selector to find the pods it manages. The selector must match the labels in the pod template, or the API server rejects the ReplicaSet.

It can also take over pods that it did not create. If matching pods with no other controller already exist, they count towards the number of replicas:

```
replicas: 3, matching pods already running: 1  →  the ReplicaSet creates 2
```

Labels only select the candidates. The ownership is recorded in the pod, under `metadata.ownerReferences`. A pod that already belongs to another controller is not taken over, even if its labels match.

We can use the same labels to filter pods:

```bash
kubectl get pods -l app=web
```

---

## Scaling

| Method | Command | Requires editing the file? |
|---|---|---|
| Edit `replicas` in the file and apply it | `kubectl apply -f replicaset.yaml` | Yes |
| Scale using the file | `kubectl scale --replicas=6 -f replicaset.yaml` | No |
| Scale using the name | `kubectl scale --replicas=6 replicaset/web-rs` | No |

```
replicaset.apps/web-rs scaled
```

> [!warning]
> `kubectl scale` only changes the object in the cluster. The file keeps the old number, and the next `kubectl apply` sets it back.

---

## Key Takeaways

- A ReplicaSet keeps the desired number of pods running
- ReplicaSets replaced ReplicationControllers, and require a `selector`
- A ReplicaSet uses labels to select pods, and can take over matching pods that have no controller
- Ownership is recorded in `metadata.ownerReferences`
- In practice we rarely create ReplicaSets ourselves: [[04 - Deployments]] do it for us
