---
title: 05 - Ingress
description: "How to route HTTP and HTTPS traffic to several Services with a single entry point, and what the Ingress controller does."
---

An **Ingress** lets clients reach several Services through a single entry point. It chooses the Service based on the **domain** or the **path**, and can also handle TLS.

This is a common setup, with a proxy inside the cluster:

```mermaid
flowchart LR

C[Client] --> LB[Load balancer<br/>or NodePort] --> IC[Ingress controller]
IC -->|/cart| S1[Service cart] --> P1[Pods]
IC -->|/videos| S2[Service videos] --> P2[Pods]
```

> [!note]
> Ingress only handles **HTTP and HTTPS**. For other protocols we expose the Service directly, with NodePort or LoadBalancer.

---

## Two Parts

| Part | What it is |
|---|---|
| **Ingress controller** | The program that watches the Ingress resources, and configures the proxy or load balancer that handles the traffic |
| **Ingress resource** | The Kubernetes object where we write the rules |

> [!warning]
> Kubernetes does not include an Ingress controller. Without one, we can create Ingress resources, but nothing happens.

---

## Ingress Controller

There are two common types:

| Type | Who receives the traffic | Example |
|---|---|---|
| **Proxy in the cluster** | A proxy that runs in pods, together with the controller | Traefik |
| **External load balancer** | A load balancer outside the cluster, which the controller only configures | AWS Load Balancer Controller, with an ALB |

The first type is usually made of:

| Object | Purpose |
|---|---|
| **Deployment** or **DaemonSet** | Runs the controller |
| **Service** | Exposes it outside the cluster: NodePort, or LoadBalancer in a cloud provider |
| **ConfigMap** | Its settings |
| **ServiceAccount**, with roles and bindings | Lets it read Ingresses, Services and Secrets from the API |
| **IngressClass** | A name, used by the Ingress resources to choose this controller |

We only expose the proxy once. After that, adding an application is just a new rule. Most controllers have a Helm chart that creates all of these objects.

> [!warning]
> The **ingress-nginx** controller, maintained by the Kubernetes community, was **retired in March 2026** and no longer gets security fixes. It is still common in older material. It is not the same as the NGINX Ingress Controller from F5, which is a different project.

---

## Ingress Resource

### Route by Path

```yaml
# ingress.yaml
apiVersion: networking.k8s.io/v1
kind: Ingress
metadata:
  name: shop
  namespace: shop
spec:
  ingressClassName: my-controller
  rules:
    - host: shop.example.com
      http:
        paths:
          - path: /cart
            pathType: Prefix
            backend:
              service:
                name: cart
                port:
                  number: 80
          - path: /videos
            pathType: Prefix
            backend:
              service:
                name: videos
                port:
                  number: 80
```

| `pathType` | Matches |
|---|---|
| `Prefix` | The path and everything below it: `/cart`, `/cart/items` |
| `Exact` | Only that path |
| `ImplementationSpecific` | Depends on the controller |

> [!note]
> The application receives the original path, such as `/cart/items`. If it does not expect `/cart`, the path has to be rewritten, and each controller has its own way to do it.

### Route by Domain

```yaml
apiVersion: networking.k8s.io/v1
kind: Ingress
metadata:
  name: domains
  namespace: shop
spec:
  ingressClassName: my-controller
  rules:
    - host: cart.example.com
      http:
        paths:
          - path: /
            pathType: Prefix
            backend:
              service:
                name: cart
                port:
                  number: 80
    - host: videos.example.com
      http:
        paths:
          - path: /
            pathType: Prefix
            backend:
              service:
                name: videos
                port:
                  number: 80
```

The Services must be in the same namespace as the Ingress.

---

## Create and Inspect

```bash
kubectl create -f ingress.yaml
kubectl get ingress -n shop
```

```
NAME   CLASS           HOSTS              ADDRESS         PORTS   AGE
shop   my-controller   shop.example.com   192.168.1.100   80      30s
```

To see the rules and events:

```bash
kubectl describe ingress shop -n shop
```

Or create one without a file:

```bash
kubectl create ingress shop -n shop --class=my-controller \
  --rule="shop.example.com/cart*=cart:80" \
  --rule="shop.example.com/videos*=videos:80"
```

---

## Default Backend

Requests that do not match any rule go to the **default backend**. We can define it in the Ingress:

```yaml
apiVersion: networking.k8s.io/v1
kind: Ingress
metadata:
  name: with-default
  namespace: shop
spec:
  ingressClassName: my-controller
  defaultBackend:
    service:
      name: not-found
      port:
        number: 80
```

If we do not, the controller decides what to answer, usually with a 404 error.

---

## TLS

The certificate and its key are stored in a Secret of the type `kubernetes.io/tls`, in the same namespace. Then we add it to the Ingress:

```yaml
# part of ingress.yaml
spec:
  tls:
    - hosts:
        - shop.example.com
      secretName: shop-tls
```

The proxy or load balancer handles HTTPS. By default, the traffic from there to the pods is usually plain HTTP.

> [!note]
> Some controllers get the certificates from another place. The AWS Load Balancer Controller, for example, uses AWS Certificate Manager.

---

## Gateway API

The **Gateway API** is the successor of Ingress, and the Kubernetes project recommends it for new projects. Ingress is still supported, but does not get new features.

| | Ingress | Gateway API |
|---|---|---|
| **Objects** | IngressClass, Ingress | GatewayClass, Gateway, and routes such as HTTPRoute |
| **Protocols** | HTTP and HTTPS | Also gRPC and others, depending on the implementation |
| **Extra features** | Annotations, different in each controller | Many are part of the standard, such as splitting traffic by weight |
| **Responsibilities** | Everything in one object | The Gateway belongs to the platform team, and the routes to the application teams |

Like Ingress, it needs a controller. Its objects are also not included in Kubernetes, and have to be installed.

---

## Key Takeaways

- An Ingress routes HTTP and HTTPS traffic by domain and path
- The resource only has the rules: a controller must be installed to apply them
- With a proxy in the cluster, the proxy is exposed with a Service, usually NodePort or LoadBalancer
- Other controllers configure a load balancer outside the cluster
- ingress-nginx is retired; for new projects, look at the Gateway API
