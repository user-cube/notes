---
title: 08 - Static Pods
description: "How the kubelet runs pods without the API server, where their files are, and how they differ from DaemonSets."
---

The kubelet can run pods by itself, without the API server or the scheduler. These are called **static pods**.

---

## How They Work

The kubelet watches a folder on its node:

| Change in the folder | What the kubelet does |
|---|---|
| A file is added | Creates the pod |
| A file is changed | Creates the pod again with the changes |
| A file is removed | Removes the pod |

It also restarts the containers if they fail.

> [!note]
> This only works for **pods**. The kubelet does not know about ReplicaSets, Deployments or Services: those depend on the control plane.

---

## Find the Folder

It is defined in the kubelet configuration file, in `staticPodPath`:

```bash
grep staticPodPath /var/lib/kubelet/config.yaml
```

```
staticPodPath: /etc/kubernetes/manifests
```

These are the usual paths in clusters created with kubeadm. If the configuration file is somewhere else, look for `--config` in the kubelet process:

```bash
ps aux | grep kubelet
```

> [!note]
> The folder can also be set with the `--pod-manifest-path` option of the kubelet, which is deprecated in favour of the configuration file.

---

## See the Pods

**On the node**, we can use the container runtime tools, even if there is no API server:

```bash
crictl ps
```

**In the cluster**, the kubelet creates a read-only copy of each static pod in the API server, called a **mirror pod**. This is why they also appear in `kubectl`, with the name of the node at the end:

```bash
kubectl get pods -n kube-system
```

```
NAME                                    READY   STATUS    RESTARTS   AGE
coredns-668d6bf9bc-7wq2l                1/1     Running   0          5d
etcd-control-plane                      1/1     Running   0          5d
kube-apiserver-control-plane            1/1     Running   0          5d
kube-controller-manager-control-plane   1/1     Running   0          5d
kube-proxy-x8k4d                        1/1     Running   0          5d
kube-scheduler-control-plane            1/1     Running   0          5d
```

Here, the pods ending in `-control-plane` are static pods.

> [!warning]
> We cannot change a static pod with `kubectl`. If we delete it, only the mirror pod is removed, and the kubelet creates it again. To change or remove a static pod, edit or remove its file on the node.

---

## Why Are They Useful?

They can run the components of the **control plane**, which must start before the cluster exists. kubeadm does this:

```bash
ls /etc/kubernetes/manifests
```

```
etcd.yaml  kube-apiserver.yaml  kube-controller-manager.yaml  kube-scheduler.yaml
```

---

## Static Pods vs DaemonSets

| | Static pods | DaemonSets |
|---|---|---|
| **Created by** | The kubelet | The DaemonSet controller, through the API server |
| **Need the control plane** | No | Yes |
| **Scheduling** | None: they run on the node that has the file | Default scheduler, with node affinity |
| **Typical use** | Control plane components | Monitoring and log agents, network components |

---

## Key Takeaways

- Static pods are created by the kubelet from files on the node
- In `kubectl` we only see a read-only copy, the mirror pod
- kubeadm uses them to run the control plane
