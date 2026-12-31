---
title: "10 - Multiple Schedulers"
description: "Run a second scheduler and choose it in a Pod."
tags:
  - kubernetes
  - cka
  - scheduling
---

If the default scheduler does not cover what we need, we can run our own. A cluster can have several at the same time, and each Pod chooses which one to use.

## Configure the Scheduler

Each scheduler needs a **different name**. Save this file on the control plane node, as `/etc/kubernetes/my-scheduler-config.yaml`:

```yaml
apiVersion: kubescheduler.config.k8s.io/v1
kind: KubeSchedulerConfiguration
clientConnection:
  kubeconfig: /etc/kubernetes/scheduler.conf
profiles:
  - schedulerName: my-scheduler
leaderElection:
  leaderElect: false
```

- `kubeconfig` is how it connects to the API server. This example uses the file of the default scheduler, and so its identity and permissions
- `leaderElect` is `false` because there is only one copy of this scheduler

## Run the Scheduler

**As a Pod.** This one is a [[09 - Static Pods|static Pod]], in `/etc/kubernetes/manifests` of the same node:

```yaml
apiVersion: v1
kind: Pod
metadata:
  name: my-custom-scheduler
  namespace: kube-system
spec:
  containers:
    - name: kube-scheduler
      image: registry.k8s.io/kube-scheduler:v1.37.0
      command:
        - kube-scheduler
        - --config=/etc/kubernetes/my-scheduler-config.yaml
      volumeMounts:
        - name: config
          mountPath: /etc/kubernetes/my-scheduler-config.yaml
          readOnly: true
        - name: kubeconfig
          mountPath: /etc/kubernetes/scheduler.conf
          readOnly: true
  volumes:
    - name: config
      hostPath:
        path: /etc/kubernetes/my-scheduler-config.yaml
        type: File
    - name: kubeconfig
      hostPath:
        path: /etc/kubernetes/scheduler.conf
        type: File
```

Use the same version as the cluster. The path in `--config` is the one **inside the container**, so it has to match `mountPath`.

**As a service**, with the binary on the node. Not common today:

```text
ExecStart=/usr/local/bin/kube-scheduler \
  --config=/etc/kubernetes/my-scheduler-config.yaml
```

Then check that it is running:

```bash
kubectl get pods --namespace=kube-system
```

> [!warning] It does not connect to the API server?
> See the address in `server`, in `scheduler.conf`. The Pod has its own network, so `127.0.0.1` is not the node. In that case, add `hostNetwork: true` to the Pod and another port, such as `--secure-port=10260`, because the default scheduler already uses 10259.

## With Several Copies

With several control plane nodes, there can be a copy on each one, but only one can be active. **Leader election** chooses it, with an object called Lease. Our scheduler needs its own, so that it does not compete with the default one:

```yaml
leaderElection:
  leaderElect: true
  resourceNamespace: kube-system
  resourceName: lock-object-my-scheduler
```

The default scheduler only has permission for a Lease called `kube-scheduler`. If we use its identity, we have to add the new one:

```bash
kubectl create role my-scheduler-lease -n kube-system \
  --verb=get,update,list,watch --resource=leases.coordination.k8s.io \
  --resource-name=lock-object-my-scheduler

kubectl create rolebinding my-scheduler-lease -n kube-system \
  --role=my-scheduler-lease --user=system:kube-scheduler
```

> [!tip] Outside of a test
> Give the scheduler its own [[11 - Service Accounts|service account]], in a Deployment, with the `system:kube-scheduler` and `system:volume-scheduler` ClusterRoles and a Role for its Lease. This way, it does not share the credentials of the default scheduler.

## Choose It in a Pod

```yaml
apiVersion: v1
kind: Pod
metadata:
  name: nginx
spec:
  schedulerName: my-scheduler
  containers:
    - name: nginx
      image: nginx
```

This is the name in `schedulerName` of the configuration, not the name of the Pod where the scheduler runs.

If the Pod stays `Pending`, the scheduler is probably not well configured. To see which one was used:

```bash
kubectl get events -o wide
```

The `SOURCE` column shows the scheduler of each `Scheduled` event.
