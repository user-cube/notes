---
title: 09 - Service Accounts
description: "How applications identify themselves to the Kubernetes API, how their tokens work, and how to create one."
---

A **service account** is an identity for applications. A pod uses it to call the Kubernetes API, for example when a monitoring tool needs to list the pods.

---

## The Default Service Account

Every namespace has a service account called `default`. Pods use it when we do not choose another.

```bash
kubectl get serviceaccounts
```

```
NAME      AGE
default   5d
```

With RBAC, it has almost no permissions. When an application needs to use the API, we should create a **dedicated** service account, instead of giving permissions to `default`.

---

## Create and Use a Service Account

```bash
kubectl create serviceaccount monitoring -n dev
```

Or with a file:

```yaml
apiVersion: v1
kind: ServiceAccount
metadata:
  name: monitoring
  namespace: dev
```

It has no extra permissions until we give it some, with a RoleBinding:

```yaml
apiVersion: rbac.authorization.k8s.io/v1
kind: RoleBinding
metadata:
  name: monitoring-view
  namespace: dev
subjects:
  - kind: ServiceAccount
    name: monitoring
    namespace: dev
roleRef:
  kind: ClusterRole
  name: view
  apiGroup: rbac.authorization.k8s.io
```

Then we choose it in the pod:

```yaml
apiVersion: v1
kind: Pod
metadata:
  name: monitoring
  namespace: dev
spec:
  serviceAccountName: monitoring
  containers:
    - name: app
      image: nginx:1.27
```

> [!note]
> We cannot change the service account of an existing pod. In a Deployment we can change it in the template, which starts a rollout.

---

## The Token in the Pod

Kubernetes adds the credentials to the pod in a **projected volume**, a folder that joins data from several sources:

```bash
kubectl exec monitoring -n dev -- ls /var/run/secrets/kubernetes.io/serviceaccount
```

```
ca.crt
namespace
token
```

| File | Content |
|---|---|
| `token` | The token of the service account |
| `ca.crt` | The CA certificate, to check the API server |
| `namespace` | The namespace of the pod |

The token is short-lived. The kubelet renews the file before it expires, and the token stops being valid when the pod is deleted.

> [!note]
> The application has to read the file again from time to time, to get the new token. Recent versions of the official client libraries do this.

---

## Do Not Mount the Token

Most applications do not need the Kubernetes API. We can turn the token off in the service account:

```yaml
apiVersion: v1
kind: ServiceAccount
metadata:
  name: web
automountServiceAccountToken: false
```

Or in the pod:

```yaml
apiVersion: v1
kind: Pod
metadata:
  name: web
spec:
  automountServiceAccountToken: false
  containers:
    - name: nginx
      image: nginx:1.27
```

If both are set, the value in the pod is used.

---

## Create a Token for External Use

For a tool outside the cluster, we can ask for a token:

```bash
kubectl create token monitoring -n dev
```

It is shown in the terminal and not stored in a Secret. By default it lasts **1 hour**. We can ask for another duration, but the API server may return a different one:

```bash
kubectl create token monitoring -n dev --duration=2h
```

It is used as a **Bearer token**:

```bash
curl --cacert ca.crt https://<api-server>:6443/api/v1/namespaces/dev/pods \
  --header "Authorization: Bearer <token>"
```

> [!info] Older versions
> Before version 1.24, Kubernetes created a Secret with a permanent token for each service account. It no longer does. We can still create one by hand, but short-lived tokens are safer.

---

## Key Takeaways

- Service accounts are identities for applications
- The `default` one should not receive permissions: create a dedicated one
- The token in the pod is short-lived and renewed by the kubelet
- Turn off the token when the application does not use the Kubernetes API
