---
title: 01 - Manual Scheduling
description: "How the scheduler assigns pods to nodes, and how to do it ourselves with nodeName or a Binding object."
---

Every pod has a field called `nodeName`, which is empty by default. The scheduler looks for pods without it, chooses the best node for each one, and assigns the pod to that node. This last step is called **binding**.

```
Pod without nodeName  →  scheduler chooses a node  →  binding sets nodeName  →  kubelet starts the pod
```

---

## Without a Scheduler

If no scheduler is running, new pods stay in the `Pending` state and have no node:

```bash
kubectl get pods -o wide
```

```
NAME    READY   STATUS    RESTARTS   AGE   IP       NODE     NOMINATED NODE   READINESS GATES
nginx   0/1     Pending   0          3m    <none>   <none>   <none>           <none>
```

> [!tip]
> A `Pending` pod with no events in `kubectl describe pod` is a sign that no scheduler is handling it. To check the scheduler: `kubectl get pods -n kube-system`.

---

## Option 1: Set nodeName

We can choose the node when we create the pod:

```yaml
apiVersion: v1
kind: Pod
metadata:
  name: nginx
spec:
  nodeName: worker-1
  containers:
    - name: nginx
      image: nginx:1.27
```

We can only write `nodeName` in the pod when we create it. A pod that has no node yet can still get one through a Binding, as shown below. Once a pod has a node, we cannot move it by editing `nodeName`: we have to delete it and create it again.

> [!warning]
> `nodeName` skips the scheduler and its checks. If the node does not exist, the pod does not run. If the node does not have enough resources, the pod fails.

---

## Option 2: Create a Binding

For a pod that already exists and has no node, we can do what the scheduler does: send a **Binding** to the API server.

```yaml
apiVersion: v1
kind: Binding
metadata:
  name: nginx
target:
  apiVersion: v1
  kind: Node
  name: worker-1
```

It is sent as a POST request, here with the same content in JSON:

```bash
kubectl proxy &    # gives local access to the API on port 8001

curl -X POST http://localhost:8001/api/v1/namespaces/default/pods/nginx/binding \
  -H "Content-Type: application/json" \
  -d '{"apiVersion":"v1","kind":"Binding","metadata":{"name":"nginx"},"target":{"apiVersion":"v1","kind":"Node","name":"worker-1"}}'
```

---

## Key Takeaways

- The scheduler handles the pods that have no `nodeName`
- Without a scheduler, pods stay `Pending`
- We can set `nodeName` at creation, or use a Binding for an existing pod without a node
- A pod that already has a node cannot be moved
- To influence the scheduler instead of skipping it, use [[04 - Node Selectors]] or [[05 - Node Affinity]]
