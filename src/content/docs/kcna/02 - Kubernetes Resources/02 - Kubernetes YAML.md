---
title: 02 - Kubernetes YAML
description: "The four top-level fields of a Kubernetes definition file, the API version of common resources, and how to create a pod from YAML."
---

Kubernetes objects are usually defined in YAML files. Most of them have the same four top-level fields.

---

## Top-Level Fields

| Field | What it is |
|---|---|
| `apiVersion` | Version of the Kubernetes API used to create the object |
| `kind` | Type of object to create |
| `metadata` | Data that identifies the object, such as its name, namespace and labels |
| `spec` | Desired state of the object. Its content depends on the `kind` |

> [!note]
> A few kinds have no `spec`. A ConfigMap, for example, uses `data`.

---

## API Versions of Common Resources

| Kind | apiVersion |
|---|---|
| Pod | `v1` |
| Service | `v1` |
| Namespace | `v1` |
| ConfigMap | `v1` |
| Secret | `v1` |
| ResourceQuota | `v1` |
| ReplicationController | `v1` |
| ReplicaSet | `apps/v1` |
| Deployment | `apps/v1` |
| DaemonSet | `apps/v1` |
| StatefulSet | `apps/v1` |
| Job | `batch/v1` |
| CronJob | `batch/v1` |
| Ingress | `networking.k8s.io/v1` |

The core resources use just `v1`. The others use `<group>/<version>`. To check the version in a cluster, see [[07 - kubectl explain]].

---

## Pod Example

```yaml
# pod.yaml
apiVersion: v1
kind: Pod
metadata:
  name: nginx
  labels:
    app: web
    tier: frontend
spec:
  containers:
    - name: nginx
      image: nginx:1.27
```

- Under `metadata` we can only use the fields that Kubernetes expects, such as `name`, `namespace`, `labels` and `annotations`
- Under `labels` we can choose our own keys and values, within some rules: values have up to 63 characters from a limited set, and the prefixes `kubernetes.io/` and `k8s.io/` are reserved
- `containers` is a list, because a pod can have more than one container

---

## Create the Pod

```bash
kubectl create -f pod.yaml
```

```
pod/nginx created
```

Check the result:

```bash
kubectl get pods --show-labels
```

```
NAME    READY   STATUS    RESTARTS   AGE   LABELS
nginx   1/1     Running   0          10s   app=web,tier=frontend
```

> [!tip]
> There is no need to write YAML from scratch. This command generates it without creating anything:
>
> ```bash
> kubectl run nginx --image=nginx:1.27 --dry-run=client -o yaml > pod.yaml
> ```

---

## Key Takeaways

- The four top-level fields are `apiVersion`, `kind`, `metadata` and `spec`
- Core resources use `v1`; ReplicaSets and Deployments use `apps/v1`
- We define our own labels, within the Kubernetes syntax rules
