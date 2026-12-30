---
title: 07 - kubectl explain
description: "How to find the API version and the fields of any resource without leaving the terminal."
---

`kubectl` has built-in documentation. It is read from the cluster, so it matches the version we are using.

---

## Find the API Version

```bash
kubectl api-resources
```

```
NAME          SHORTNAMES   APIVERSION   NAMESPACED   KIND
configmaps    cm           v1           true         ConfigMap
namespaces    ns           v1           false        Namespace
nodes         no           v1           false        Node
pods          po           v1           true         Pod
services      svc          v1           true         Service
deployments   deploy       apps/v1      true         Deployment
replicasets   rs           apps/v1      true         ReplicaSet
...
```

It also shows the short names, which save typing: `kubectl get po` is the same as `kubectl get pods`.

---

## Explore the Fields

Show the top-level fields of a resource:

```bash
kubectl explain pods
```

```
KIND:       Pod
VERSION:    v1

DESCRIPTION:
    Pod is a collection of containers that can run on a host. This resource is
    created by clients and scheduled onto hosts.

FIELDS:
  apiVersion	<string>
  ...
  kind	<string>
  ...
  metadata	<ObjectMeta>
  ...
  spec	<PodSpec>
  ...
  status	<PodStatus>
  ...
```

To go deeper, add the field to the path:

```bash
kubectl explain pods.spec
kubectl explain pods.spec.containers.image
```

Show every field as a tree, without descriptions:

```bash
kubectl explain pods --recursive
```

> [!tip]
> Combine it with `less` or `grep` to find a field quickly:
>
> ```bash
> kubectl explain pods --recursive | grep -i -A5 tolerations
> ```

---

## Key Takeaways

- `kubectl api-resources` shows the API version, short names and kinds
- `kubectl explain <resource>.<field>` documents each field
- `--recursive` shows the full structure
