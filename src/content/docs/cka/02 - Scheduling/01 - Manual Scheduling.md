---
title: "01 - Manual Scheduling"
description: "How the scheduler assigns a node to a Pod, and how to do it yourself."
tags:
  - kubernetes
  - cka
  - scheduling
---

Every Pod has a field called `nodeName`, which is empty by default.

The scheduler looks for Pods where this field is empty, picks the best node for each one with its algorithm, and binds the Pod to that node.

## Without a Scheduler

If the cluster has no scheduler running, the Pods stay in the `Pending` state. There are two ways to choose the node ourselves.

### Set nodeName

This can only be done when the Pod is created:

```yaml
apiVersion: v1
kind: Pod
metadata:
  name: nginx
spec:
  nodeName: node02
  containers:
    - name: nginx
      image: nginx
```

If you try to change it later, Kubernetes returns an error. Delete the Pod and create it again.

### Create a Binding

For a Pod that already exists and has no node, send a `Binding` object to the API. This is what the scheduler does:

```yaml
apiVersion: v1
kind: Binding
metadata:
  name: nginx
target:
  apiVersion: v1
  kind: Node
  name: node02
```

It is sent in JSON, in a `POST` request to the `binding` address of the Pod:

```bash
curl --request POST --header "Content-Type: application/json" \
  --data '{"apiVersion":"v1","kind":"Binding","metadata":{"name":"nginx"},"target":{"apiVersion":"v1","kind":"Node","name":"node02"}}' \
  http://localhost:8001/api/v1/namespaces/default/pods/nginx/binding
```

This example uses `kubectl proxy`, which listens on port 8001 and handles the authentication.

> [!tip] Exam tip: Pod in `Pending` and no events
> If `kubectl describe pod` shows no events, the scheduler may not be running. Check with `kubectl get pods -n kube-system`.
