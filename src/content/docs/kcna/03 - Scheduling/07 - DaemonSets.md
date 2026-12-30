---
title: 07 - DaemonSets
description: "How DaemonSets run one pod on each node, their typical uses, and how their pods are scheduled."
---

A **DaemonSet** runs one copy of a pod on each node of the cluster:

- When a node joins the cluster, it gets a pod
- When a node is removed, its pod is removed too

```mermaid
flowchart LR

DS[DaemonSet] --> P1
DS --> P2
DS --> P3

subgraph Node 1
  P1[Pod]
end
subgraph Node 2
  P2[Pod]
end
subgraph Node 3
  P3[Pod]
end
```

| | ReplicaSet | DaemonSet |
|---|---|---|
| **Number of pods** | The number in `replicas` | One for each eligible node |

---

## Use Cases

- Monitoring agents
- Log collectors
- Network components, such as network plugins and **kube-proxy**, which kubeadm installs as a DaemonSet

---

## Definition

It is similar to a ReplicaSet, but has no `replicas`. This example runs the Prometheus **node-exporter**, which collects metrics from each node:

```yaml
# daemonset.yaml
apiVersion: apps/v1
kind: DaemonSet
metadata:
  name: monitoring-agent
spec:
  selector:
    matchLabels:
      app: monitoring-agent
  template:
    metadata:
      labels:
        app: monitoring-agent
    spec:
      hostNetwork: true           # see the network of the node
      hostPID: true               # see the processes of the node
      containers:
        - name: node-exporter
          image: prom/node-exporter:v1.8.2
          args:
            - --path.rootfs=/host
          volumeMounts:
            - name: root
              mountPath: /host
              readOnly: true
              mountPropagation: HostToContainer
      volumes:
        - name: root
          hostPath:
            path: /               # filesystem of the node
```

> [!warning]
> By default a container only sees its own environment. Without the `host` settings above, the pod would be `Ready` but would not collect the right metrics from the node. This access is sensitive, so give it only to agents that need it.

> [!note]
> This DaemonSet does not run on nodes with a taint it does not tolerate, such as the control plane nodes. To include them, add a toleration. Some are added automatically, such as those for nodes that are not ready, unreachable or marked as unschedulable. To use only some nodes, add a `nodeSelector` or node affinity.

---

## Create and Inspect

```bash
kubectl create -f daemonset.yaml
kubectl get daemonsets
```

```
NAME               DESIRED   CURRENT   READY   UP-TO-DATE   AVAILABLE   NODE SELECTOR   AGE
monitoring-agent   2         2         2       2            2           <none>          30s
```

`DESIRED` is the number of nodes that should run the pod. For more details:

```bash
kubectl describe daemonset monitoring-agent
```

> [!tip]
> There is no `kubectl create daemonset`. A quick way is to generate the YAML of a Deployment with `--dry-run=client -o yaml`, change the `kind` to `DaemonSet`, and remove `replicas` and `strategy`.

---

## How Are the Pods Scheduled?

| Version | How it works |
|---|---|
| Before 1.12 | The DaemonSet controller set `nodeName` itself, without using the scheduler |
| Since 1.12 | The controller adds a node affinity rule to each pod, and by default the default scheduler does the binding |

We can choose another scheduler with `spec.template.spec.schedulerName`.

---

## Key Takeaways

- A DaemonSet runs one pod on each eligible node
- It is used for agents that every node needs
- By default, its pods go through the default scheduler, with node affinity
