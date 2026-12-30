---
title: 04 - Deployments
description: "What Deployments add to ReplicaSets, how to create one, and the objects it creates."
---

A **Deployment** manages ReplicaSets for us. It adds what we need to update an application safely:

- **Rolling updates**: replace the instances gradually
- **Rollback**: return to a previous version
- **Pause and resume**: group several changes into a single update

```mermaid
flowchart LR

D[Deployment] --> RS[ReplicaSet]
RS --> P1[Pod]
RS --> P2[Pod]
RS --> P3[Pod]
```

---

## Definition

It looks almost the same as a ReplicaSet. Only the `kind` changes, and `template` still holds the definition of the pods:

```yaml
# deployment.yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: web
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

---

## Create and Inspect

```bash
kubectl create -f deployment.yaml
kubectl get deployments
```

```
NAME   READY   UP-TO-DATE   AVAILABLE   AGE
web    3/3     3            3           30s
```

| Column | Meaning |
|---|---|
| `READY` | Pods ready / pods desired |
| `UP-TO-DATE` | Pods that already run the latest version of the template |
| `AVAILABLE` | Pods available to users |

To list the pods, ReplicaSets, Deployments and Services in the namespace:

```bash
kubectl get all
```

```
NAME                       READY   STATUS    RESTARTS   AGE
pod/web-7c5ddbdf54-2xkqp   1/1     Running   0          30s
pod/web-7c5ddbdf54-8hn4r   1/1     Running   0          30s
pod/web-7c5ddbdf54-zt6vm   1/1     Running   0          30s

NAME                 TYPE        CLUSTER-IP   EXTERNAL-IP   PORT(S)   AGE
service/kubernetes   ClusterIP   10.96.0.1    <none>        443/TCP   5d

NAME                  READY   UP-TO-DATE   AVAILABLE   AGE
deployment.apps/web   3/3     3            3           30s

NAME                             DESIRED   CURRENT   READY   AGE
replicaset.apps/web-7c5ddbdf54   3         3         3       30s
```

The names show who owns what:

```
web                      Deployment
web-7c5ddbdf54           ReplicaSet  (Deployment name + template hash)
web-7c5ddbdf54-2xkqp     Pod         (ReplicaSet name + random suffix)
```

> [!note]
> Despite its name, `kubectl get all` does not show everything. ConfigMaps, Secrets and Ingresses, for example, are left out.

---

## Key Takeaways

- A Deployment creates a ReplicaSet, and the ReplicaSet creates the pods
- Deployments add rolling updates, rollback, and pause and resume
- They are the usual way to run stateless applications
- See [[05 - Rolling Updates and Rollbacks]] for how updates work
