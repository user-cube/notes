---
title: "01 - Monitor Cluster Components"
description: "See how much CPU and memory the nodes and Pods use, with Metrics Server."
tags:
  - kubernetes
  - cka
  - monitoring
---

Kubernetes does not come with a full monitoring solution. There are several projects to choose from, both open source, such as Prometheus, and proprietary, such as Datadog.

For the basics, CPU and memory, there is **Metrics Server**.

## Heapster and Metrics Server

**Heapster** was the first project to bring monitoring and analysis to Kubernetes. It has been retired. Metrics Server, a different project, replaced it for the basic CPU and memory metrics.

Metrics Server:

- Is installed once per cluster
- Collects metrics from the nodes and Pods, and aggregates them
- Keeps them **in memory only**, never on disk

> [!warning] No history
> Metrics Server only shows current values. To see how they changed over time, you need a full monitoring solution such as Prometheus.

## Where the Metrics Come From

The kubelet on each node gets the metrics of the containers from **cAdvisor**, which is part of it, or from the container runtime, through the CRI. It makes them available at `/metrics/resource`, and Metrics Server reads them from there.

```mermaid
flowchart LR
    A["Containers"] --> B["cAdvisor<br/>or CRI"] --> C["Kubelet<br/>/metrics/resource"] --> D["Metrics Server"] --> E["API Server"] --> F["kubectl top"]
```

The Horizontal Pod Autoscaler uses these same metrics.

## Install Metrics Server

```bash
kubectl apply -f https://github.com/kubernetes-sigs/metrics-server/releases/latest/download/components.yaml
```

> [!tip] Installed, but not ready?
> On test clusters made with kubeadm, the kubelet certificates are usually not signed by the cluster's certificate authority, so Metrics Server refuses to connect. For a test cluster only, add `--kubelet-insecure-tls` to its arguments:
>
> ```bash
> kubectl edit deployment metrics-server -n kube-system
> ```

## See the Metrics

Wait a minute or two for the first metrics to be collected.

| Command | What it shows |
|---|---|
| `kubectl top node` | CPU and memory of each node |
| `kubectl top pod` | CPU and memory of each Pod in the current namespace |
| `kubectl top pod -A` | The same, for all namespaces |
| `kubectl top pod --containers` | The same, for each container |

> [!tip] Exam tip: find the Pod that uses the most
> ```bash
> kubectl top pod -A --sort-by=cpu
> kubectl top pod -A --sort-by=memory
> ```
