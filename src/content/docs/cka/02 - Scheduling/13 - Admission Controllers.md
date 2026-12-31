---
title: "13 - Admission Controllers"
description: "Check, change or reject requests before they are saved."
tags:
  - kubernetes
  - cka
  - security
---

Before an object is saved, the request goes through three checks:

| Step | What it does |
|---|---|
| **Authentication** | Confirms who is making the request |
| **Authorization** | Confirms that this user can do this operation |
| **Admission control** | Checks **what** is being requested, and can change it or reject it |

Admission controllers let us enforce how the cluster is used. Authorization can say "this user can create Pods", but not "no Pod can use the `latest` tag". Admission control can.

They act on requests that create, change or delete objects. They do not act on requests that only read them.

## Built-in Controllers

Kubernetes comes with many admission controllers. Not all of them are on by default:

| Controller | What it does | On by default |
|---|---|:---:|
| `NamespaceLifecycle` | Rejects requests to namespaces that do not exist, or that are being deleted | Yes |
| `DefaultStorageClass` | Adds the default storage class to PersistentVolumeClaims that do not set one | Yes |
| `AlwaysPullImages` | Sets `imagePullPolicy: Always` on every Pod | No |
| `EventRateLimit` | Limits how many events the API server accepts | No |
| `NamespaceExists` | Rejects requests to namespaces that do not exist | No |
| `NamespaceAutoProvision` | Creates the namespace if it does not exist | No |

> [!note] `Always` does not mean a full download
> Each time a container starts, the image is checked in the registry, which needs valid credentials. Layers that are already on the node are reused.

## Example: Namespace That Does Not Exist

```bash
kubectl run nginx --image=nginx --namespace=blue
```

```text
Error from server (NotFound): namespaces "blue" not found
```

The request was authenticated and authorized, but an admission controller found that the namespace does not exist and rejected it.

With `NamespaceAutoProvision` on, the namespace would be created automatically, and then the Pod.

> [!tip] Use NamespaceLifecycle
> `NamespaceLifecycle` does the same check as `NamespaceExists` and is already on. It also protects the `default`, `kube-system` and `kube-public` namespaces from being deleted. It does not create namespaces.

## See Which Ones Are On by Default

On a kubeadm cluster, run the command inside the API server Pod:

```bash
kubectl exec -n kube-system kube-apiserver-<node-name> -- \
  kube-apiserver -h | grep enable-admission-plugins
```

This shows the defaults. To see what your cluster adds or removes, look at the options in `/etc/kubernetes/manifests/kube-apiserver.yaml`:

```bash
grep admission-plugins /etc/kubernetes/manifests/kube-apiserver.yaml
```

## Turn Controllers On and Off

First, save a copy of the manifest **outside** `/etc/kubernetes/manifests`:

```bash
cp /etc/kubernetes/manifests/kube-apiserver.yaml /root/kube-apiserver.yaml.bak
```

> [!warning] Never keep the copy in the same folder
> The kubelet reads every file in that folder that does not start with a dot, whatever its extension. A `.bak` copy also counts as a static Pod manifest, and its old settings can take effect instead of yours.

Then edit the API server options in the original file:

```yaml
spec:
  containers:
    - command:
        - kube-apiserver
        - --enable-admission-plugins=NodeRestriction,NamespaceAutoProvision
        - --disable-admission-plugins=DefaultStorageClass
```

- `--enable-admission-plugins` adds to the ones that are on by default
- `--disable-admission-plugins` turns off the ones you list, even if they are on by default

The kubelet restarts the API server when you save the file, so `kubectl` stops working for a moment.

> [!tip] Exam tip: the API server does not come back
> `kubectl` does not work without the API server, so look directly on the node.
>
> First, check whether the container exists:
>
> ```bash
> crictl ps -a | grep apiserver
> ```
>
> If it does, see its logs with `crictl logs <container-id>`. If it does not, the kubelet could not start it, so look at the kubelet:
>
> ```bash
> systemctl status kubelet
> journalctl -u kubelet --no-pager | grep apiserver | tail -n 30
> ```
