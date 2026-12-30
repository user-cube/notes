---
title: 01 - Kubernetes Services
description: "Why pods need Services, how a Service finds its pods, and the differences between ClusterIP, NodePort and LoadBalancer."
---

Pods are temporary: they can be replaced at any time, and the new ones have other IP addresses. A **Service** gives a group of pods a stable address and name, and distributes the traffic between them.

```mermaid
flowchart LR

C[Client pod] --> S[Service web<br/>10.96.45.12]
S --> P1[Pod<br/>10.244.1.5]
S --> P2[Pod<br/>10.244.2.7]
S --> P3[Pod<br/>10.244.2.8]
```

---

## How a Service Finds Its Pods

It uses a **selector** with the labels of the pods. Kubernetes keeps the list of addresses up to date in objects called **EndpointSlices**:

```bash
kubectl get endpointslices -l kubernetes.io/service-name=web
```

```
NAME        ADDRESSTYPE   PORTS   ENDPOINTS                          AGE
web-x7k2p   IPv4          80      10.244.1.5,10.244.2.7,10.244.2.8   5m
```

Normally, only the pods that are **ready** receive traffic.

> [!tip]
> If a Service does not answer, check this list first:
>
> - **It is empty**: the selector probably does not match the labels of any running pod
> - **It has addresses**: the pods may not be ready. They can stay in the list, marked with `ready: false`
>
> The table does not show this condition. To see it:
>
> ```bash
> kubectl get endpointslices -l kubernetes.io/service-name=web -o yaml
> ```

On each node, **kube-proxy**, or a network plugin that replaces it, creates the rules that send the traffic to the pods.

---

## Service Types

| Type | Reachable from | Use |
|---|---|---|
| `ClusterIP` (default) | Inside the cluster | Communication between applications |
| `NodePort` | Outside, through a port on the nodes | Tests, or behind an external load balancer |
| `LoadBalancer` | Outside, through a load balancer | Applications exposed in a cloud provider |
| `ExternalName` | Inside the cluster | A DNS alias for an external name. It has no selector or pods |

Each of the first three usually builds on the previous one: a NodePort also has a ClusterIP, and a LoadBalancer normally also has a NodePort.

---

## ClusterIP

```yaml
# service.yaml
apiVersion: v1
kind: Service
metadata:
  name: web
spec:
  type: ClusterIP
  selector:
    app: web
  ports:
    - port: 80
      targetPort: 8080
```

| Field | Meaning |
|---|---|
| `port` | Port of the Service |
| `targetPort` | Port of the container. If it is missing, it is the same as `port` |

Other pods can reach it at `http://web`, or `http://web.<namespace>` from another namespace. See [[04 - Cluster DNS]].

---

## NodePort

It opens the same port on the nodes, in the range 30000-32767 by default:

```yaml
apiVersion: v1
kind: Service
metadata:
  name: web-nodeport
spec:
  type: NodePort
  selector:
    app: web
  ports:
    - port: 80
      targetPort: 8080
      nodePort: 30080
```

```
http://<address of any node>:30080  →  Service  →  Pod
```

By default it works with any node, even one that does not run the pod. If we do not set `nodePort`, Kubernetes chooses a free one.

---

## LoadBalancer

```yaml
apiVersion: v1
kind: Service
metadata:
  name: web-public
spec:
  type: LoadBalancer
  selector:
    app: web
  ports:
    - port: 80
      targetPort: 8080
```

The cloud provider creates a load balancer and gives it an external address:

```bash
kubectl get service web-public
```

```
NAME         TYPE           CLUSTER-IP     EXTERNAL-IP    PORT(S)        AGE
web-public   LoadBalancer   10.96.12.200   203.0.113.10   80:31245/TCP   2m
```

> [!note]
> Something has to create the load balancer. In a cluster outside a cloud provider, `EXTERNAL-IP` stays `<pending>`, unless we install a tool such as **MetalLB**.

> [!tip]
> Each LoadBalancer Service usually creates, and charges for, a separate load balancer. To expose several HTTP applications through only one, use an [[05 - Ingress]] or the Gateway API.

---

## Create a Service Quickly

```bash
kubectl expose deployment web --port=80 --target-port=8080
kubectl get services
```

---

## Key Takeaways

- A Service gives a stable address and name to a group of pods
- It finds the pods by their labels, and only uses those that are ready
- ClusterIP is internal; NodePort and LoadBalancer expose the application outside
