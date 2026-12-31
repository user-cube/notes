---
title: "15 - Exam Tips"
description: "Quick commands for labels, taints, DaemonSets and editing Pods."
tags:
  - kubernetes
  - cka
  - kubectl
  - exam-tips
---

## Find Pods by Label

```bash
# One label
kubectl get pods --selector app=web

# Several labels: the Pod has to have all of them
kubectl get pods --selector app=web,env=prod
```

Do not put spaces around the comma. `-l` is the short form of `--selector`.

See also: [[02 - Labels and Selectors]]

## Add and Remove Taints

```bash
# Add
kubectl taint nodes node01 app=blue:NoSchedule

# Remove: the same, with a "-" at the end
kubectl taint nodes node01 app=blue:NoSchedule-

# Remove every taint with that key
kubectl taint nodes node01 app-
```

The effect can be `NoSchedule`, `PreferNoSchedule` or `NoExecute`.

See also: [[03 - Taints and Tolerations]]

## Create a DaemonSet

There is no `kubectl create daemonset`. The quickest way is to generate the YAML of a Deployment, which is very similar:

```bash
kubectl create deployment monitoring --image=nginx --dry-run=client -o yaml > daemonset.yaml
```

Then, in the file:

1. Change `kind` to `DaemonSet`
2. Remove `replicas`, `strategy` and `status`
3. Create it with `kubectl apply -f daemonset.yaml`

See also: [[08 - DaemonSets]]

## Edit a Pod

Most fields of a Pod cannot be changed after it is created. With a normal `kubectl edit`, the only ones you can change in `spec` are:

- `containers[*].image`
- `initContainers[*].image`
- `activeDeadlineSeconds`
- `tolerations`, but only to add new ones
- `terminationGracePeriodSeconds` and `schedulingGates`, with limitations

```bash
kubectl edit pod nginx
```

Some other changes have their own operation, and do not need a new Pod:

| Change | Command |
|---|---|
| CPU and memory requests and limits | `kubectl edit pod nginx --subresource resize` |
| Add a temporary container for debugging | `kubectl debug nginx -it --image=busybox` |

For the rest, delete the Pod and create it again:

```bash
# 1. Save the definition, then edit the file
kubectl get pod nginx -o yaml > pod.yaml

# 2. Delete the Pod and create the new one
kubectl delete pod nginx
kubectl apply -f pod.yaml
```

> [!tip] In one command
> `kubectl replace --force -f pod.yaml` deletes the Pod and creates it again.

If the Pod belongs to a Deployment, edit the **Deployment** instead: it replaces the Pods for you.
