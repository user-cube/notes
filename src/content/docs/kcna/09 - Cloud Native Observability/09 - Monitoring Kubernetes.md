---
title: 09 - Monitoring Kubernetes
description: "Where the metrics of a cluster come from, and how to install Prometheus with an operator."
---

Prometheus can run inside the cluster that it monitors. It is close to the targets, uses the infrastructure that we already have, and finds the targets with the Kubernetes API.

> [!note]
> If the cluster stops, Prometheus stops too. For important clusters, have at least one check from outside.

---

## Where the Metrics Come From

| Source | Metrics | Example |
|---|---|---|
| **Control plane** | API server, scheduler, etcd, CoreDNS | Requests to the API server |
| **kubelet**, with cAdvisor | Each container | CPU and memory of a container |
| **kube-state-metrics** | State of the Kubernetes objects | Replicas available in a Deployment |
| **Node exporter** | Each node | Free disk space |
| **Applications** | Our own | Number of orders |

> [!note]
> In managed clusters, some parts of the control plane, such as etcd, are usually not accessible.

### Do Not Confuse

| | Metrics Server | kube-state-metrics |
|---|---|---|
| **Shows** | Current CPU and memory | State of the objects |
| **Used by** | `kubectl top` and the HPA | Prometheus |

Neither is included in every cluster.

---

## Node Exporter on Each Node

There are three ways:

- Install it by hand on each server
- Include it in the image used to create the nodes
- Use a **DaemonSet**, which creates a pod on each node. This is the most common one. See [[07 - DaemonSets]]

---

## Service Discovery

Pods are created and removed all the time, so a fixed list of targets does not work. Prometheus asks the Kubernetes API for the nodes, pods, Services and endpoints that exist, and updates the list automatically.

---

## Install

| Method | Description |
|---|---|
| **By hand** | We write all the files: Deployment, ConfigMap, permissions... A lot of work |
| **Helm**, with `kube-prometheus-stack` | Installs everything already configured |

**Helm** is a package manager for Kubernetes. A **chart** is a package with templates of YAML files, which Helm fills in and sends to the cluster.

```bash
helm install monitoring \
  oci://ghcr.io/prometheus-community/charts/kube-prometheus-stack \
  --namespace monitoring --create-namespace
```

It installs:

- Prometheus and Alertmanager
- Grafana, with dashboards
- Node exporter and kube-state-metrics
- The Prometheus Operator

> [!warning]
> This installation is good for tests, but does not keep the data. By default, Prometheus uses temporary storage, and the history is lost when its pod is replaced.

To keep the history, we ask for a volume, and use a StorageClass that exists in the cluster:

```yaml
# values.yaml
prometheus:
  prometheusSpec:
    retention: 15d
    storageSpec:
      volumeClaimTemplate:
        spec:
          storageClassName: balanced
          accessModes: ["ReadWriteOnce"]
          resources:
            requests:
              storage: 50Gi
```

```bash
helm upgrade --install monitoring \
  oci://ghcr.io/prometheus-community/charts/kube-prometheus-stack \
  --namespace monitoring --create-namespace -f values.yaml
```

See [[07 - Storage Classes]].

To open Prometheus on our computer:

```bash
kubectl port-forward -n monitoring service/monitoring-kube-prometheus-prometheus 9090:9090
```

---

## Prometheus Operator

An **operator** is a controller made for a specific application. It extends the Kubernetes API with new types of objects, and knows how to create, configure and update that application.

With this one, we do not write a StatefulSet for Prometheus. We create an object of the type `Prometheus`, and the operator does the rest.

| Object | Purpose |
|---|---|
| `Prometheus` | An instance of Prometheus |
| `Alertmanager` | An instance of Alertmanager |
| `ServiceMonitor` | Which **Services** to monitor |
| `PodMonitor` | Which **pods** to monitor, without a Service |
| `PrometheusRule` | Alert and recording rules |
| `AlertmanagerConfig` | Where to send the alerts |

---

## ServiceMonitor

To monitor an application, we create a `ServiceMonitor` instead of changing `prometheus.yml`:

```yaml
apiVersion: v1
kind: Service
metadata:
  name: shop
  namespace: shop
  labels:
    app: shop
spec:
  selector:
    app: shop
  ports:
    - name: metrics
      port: 8080
---
apiVersion: monitoring.coreos.com/v1
kind: ServiceMonitor
metadata:
  name: shop
  namespace: shop
  labels:
    release: monitoring      # so that Prometheus finds it
spec:
  selector:
    matchLabels:
      app: shop              # labels of the Service
  endpoints:
    - port: metrics          # name of the port, not the number
      path: /metrics
      interval: 30s
```

```mermaid
flowchart LR

P[Prometheus] -->|release: monitoring| SM[ServiceMonitor]
SM -->|app: shop| S[Service]
S --> E[Pods]
P -.->|scrape| E
```

> [!warning]
> If the target does not appear, check the labels first. By default, this chart only uses the `ServiceMonitor` objects with the label `release: <name of the installation>`.

---

## Alert Rules

```yaml
apiVersion: monitoring.coreos.com/v1
kind: PrometheusRule
metadata:
  name: shop
  namespace: shop
  labels:
    release: monitoring
spec:
  groups:
    - name: shop
      rules:
        - alert: DeploymentWithoutReplicas
          expr: kube_deployment_status_replicas_available{namespace="shop"} == 0
          for: 5m
          labels:
            severity: critical
          annotations:
            summary: "{{ $labels.deployment }} has no available pods"
```

---

## Key Takeaways

- The kubelet shows the metrics of the containers, kube-state-metrics those of the objects, and the node exporter those of the nodes
- `kube-prometheus-stack` installs everything with Helm
- With the operator, we configure Prometheus using Kubernetes objects such as `ServiceMonitor`
