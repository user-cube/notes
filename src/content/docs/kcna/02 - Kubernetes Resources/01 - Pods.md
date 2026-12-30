---
title: 01 - Pods
description: "What pods are, why some have more than one container, and how to list and inspect them."
---

Kubernetes does not deploy containers directly. It wraps them in an object called a **Pod**, the smallest unit we can deploy in Kubernetes.

---

## Pods and Scaling

A pod usually runs **one container**. To scale an application, we do not add another copy of the container to the pod: we create **more pods**.

```
Scale up:  1 pod (1 container)  →  3 pods (1 container each)
```

The scheduler chooses a node based on:

- **Resources**: the CPU and memory the pod **requests**, compared with what the node can still allocate
- **Constraints**: for example, a node with a `NoSchedule` **taint** does not receive pods without a matching **toleration**

> [!note]
> The scheduler looks at the requests, not at the current usage. A node that is almost idle can still be full if its pods have already requested all of its capacity.

---

## Multi-Container Pods

A pod can have more than one container. They are usually not copies of the same application, but a main container and a **helper** (or *sidecar*), such as a log collector or a proxy.

Containers in the same pod:

- Are always scheduled on the same node
- Share the network, so they reach each other through `localhost`
- Can share storage, through volumes mounted in each container

```yaml
apiVersion: v1
kind: Pod
metadata:
  name: web-with-helper
spec:
  volumes:
    - name: logs
      emptyDir: {}
  containers:
    - name: web
      image: nginx:1.27
      volumeMounts:
        - name: logs
          mountPath: /var/log/nginx
    - name: log-reader
      image: busybox:1.36
      command: ["sh", "-c", "tail -F /logs/access.log"]
      volumeMounts:
        - name: logs
          mountPath: /logs
```

> [!note]
> This is not a common case. Use it only when the containers must run together. Two applications that scale separately belong in separate pods.

---

## Useful Commands

List the pods:

```bash
kubectl get pods
```

```
NAME    READY   STATUS    RESTARTS   AGE
nginx   1/1     Running   0          2m
```

`READY` shows how many containers are ready out of the total in the pod.

Show more columns, such as the pod IP and the node:

```bash
kubectl get pods -o wide
```

```
NAME    READY   STATUS    RESTARTS   AGE   IP           NODE       NOMINATED NODE   READINESS GATES
nginx   1/1     Running   0          2m    10.244.1.5   worker-1   <none>           <none>
```

Show the details and recent events of a pod:

```bash
kubectl describe pod nginx
```

```
Name:             nginx
Namespace:        default
Node:             worker-1/192.168.1.11
Labels:           run=nginx
Status:           Running
IP:               10.244.1.5
Containers:
  nginx:
    Image:          nginx:1.27
    State:          Running
    Ready:          True
    Restart Count:  0
...
Events:
  Type    Reason     Age   From               Message
  ----    ------     ----  ----               -------
  Normal  Scheduled  2m    default-scheduler  Successfully assigned default/nginx to worker-1
  Normal  Pulling    2m    kubelet            Pulling image "nginx:1.27"
  Normal  Created    2m    kubelet            Created container: nginx
  Normal  Started    2m    kubelet            Started container nginx
```

> [!tip]
> When a pod does not start, look at `Events` first. It usually shows the cause, such as an image that cannot be pulled.

---

## Key Takeaways

- A pod is the smallest unit we can deploy, and it usually has one container
- We scale by adding pods, not containers
- Containers in the same pod share the network and can share storage
