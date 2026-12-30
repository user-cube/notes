---
title: 09 - Multiple Schedulers
description: "How to run a second scheduler, choose it in a pod, and check which one was used."
---

If the default scheduler does not cover our needs, we can write our own and run it in the same cluster. Each pod chooses which one to use.

Each scheduler needs a **different name**. The default one is `default-scheduler`.

---

## Configure the Scheduler

The name is defined in a configuration file:

```yaml
# my-scheduler-config.yaml
apiVersion: kubescheduler.config.k8s.io/v1
kind: KubeSchedulerConfiguration
clientConnection:
  kubeconfig: /etc/kubernetes/scheduler.conf
profiles:
  - schedulerName: my-scheduler
leaderElection:
  leaderElect: false
```

> [!info] Leader election
> With several control plane nodes, there can be several copies of the same scheduler. With `leaderElect: true`, only one of them is active at a time. A second scheduler then needs its own `resourceName`, so that it does not compete with the default one.

---

## Run the Scheduler

| Method | Notes |
|---|---|
| Program installed as a service on the node | Uncommon today |
| Static pod | How kubeadm runs the default scheduler |
| Deployment | Needs a ServiceAccount with permissions, and the configuration in a ConfigMap |

This is a simplified example of a static pod on a control plane node. It uses the standard Kubernetes scheduler with another name:

```yaml
apiVersion: v1
kind: Pod
metadata:
  name: my-scheduler
  namespace: kube-system
spec:
  containers:
    - name: my-scheduler
      image: registry.k8s.io/kube-scheduler:v1.34.0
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

---

## Use It in a Pod

```yaml
apiVersion: v1
kind: Pod
metadata:
  name: nginx
spec:
  schedulerName: my-scheduler
  containers:
    - name: nginx
      image: nginx:1.27
```

> [!warning]
> If no scheduler with that name is running, the pod stays `Pending`. Check the name first, and then the logs of the scheduler: `kubectl logs my-scheduler-<node-name> -n kube-system`.

---

## Check Which Scheduler Was Used

```bash
kubectl get events -o wide
```

```
LAST SEEN   TYPE     REASON      OBJECT      SUBOBJECT   SOURCE         MESSAGE                                           FIRST SEEN   COUNT   NAME
12s         Normal   Scheduled   pod/nginx               my-scheduler   Successfully assigned default/nginx to worker-1   12s          1       nginx.18a2f3c4d5e6f7a8
```

The `SOURCE` of the `Scheduled` event is the name of the scheduler.

---

## Key Takeaways

- A cluster can have several schedulers, each with its own name
- A pod chooses one with `spec.schedulerName`
- Leader election keeps only one copy of the same scheduler active
- When we only need different settings, [[10 - Scheduler Profiles]] are simpler
