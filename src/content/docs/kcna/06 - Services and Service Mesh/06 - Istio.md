---
title: 06 - Istio
description: "The architecture of Istio, its main resources, and examples of traffic splitting and mTLS."
---

**Istio** is an open source service mesh, and a graduated project of the CNCF. It can work in two modes: with sidecars, or without them (**ambient**).

---

## Architecture: Sidecar Mode

In this mode, each pod has its own [[03 - Envoy]] proxy:

| Component | Where it runs | What it does |
|---|---|---|
| **istiod** | In its own Deployment | The control plane |
| **Envoy** | Next to each application | The data plane: handles the traffic |
| **Istio agent** | In the same container as Envoy | Gets the certificates and configuration for Envoy |

Older versions had three separate control plane components. Since version 1.5 they are all part of **istiod**:

| Old component | Function |
|---|---|
| **Pilot** | Service discovery and configuration of the proxies |
| **Citadel** | Creates and manages the certificates |
| **Galley** | Validates the configuration |

---

## Sidecar and Ambient Modes

| | Sidecar mode | Ambient mode |
|---|---|---|
| **Proxy** | An Envoy in each pod | A shared proxy on each node (**ztunnel**), for encryption and identity |
| **HTTP features** | In the sidecar | In an optional Envoy, called **waypoint** |
| **To add an application** | Its pods have to be created again | No restart needed |

The control plane is istiod in both. In ambient mode, the data plane is **ztunnel**, which is not Envoy. Envoy is only used in the waypoints, when we need HTTP features.

---

## Main Resources

Istio adds its own types of objects to Kubernetes, with **CRDs** (Custom Resource Definitions):

| Resource | Purpose |
|---|---|
| `VirtualService` | How requests are routed |
| `DestinationRule` | What happens after the routing: versions, load balancing, TLS |
| `Gateway` | Entry and exit of traffic in the mesh |
| `PeerAuthentication` | mTLS between services |
| `AuthorizationPolicy` | Who can call each service |

> [!note]
> The `Gateway` of Istio is not the same as the one in the Kubernetes Gateway API, but Istio supports both.

---

## Example: Split the Traffic (Sidecar Mode)

> [!warning]
> This example is for sidecar mode. In ambient mode, HTTP rules need a waypoint, and the recommended way to write them is the Gateway API, with `HTTPRoute`. There, `VirtualService` has limited support, and cannot be used together with Gateway API routes.

Send 10% of the requests to a new version. First we define the versions, using the labels of the pods:

```yaml
apiVersion: networking.istio.io/v1
kind: DestinationRule
metadata:
  name: reviews
spec:
  host: reviews
  subsets:
    - name: v1
      labels:
        version: v1
    - name: v2
      labels:
        version: v2
```

Then we divide the traffic:

```yaml
apiVersion: networking.istio.io/v1
kind: VirtualService
metadata:
  name: reviews
spec:
  hosts:
    - reviews
  http:
    - route:
        - destination:
            host: reviews
            subset: v1
          weight: 90
        - destination:
            host: reviews
            subset: v2
          weight: 10
```

This is called a **canary** release: we test the new version with a small part of the traffic, and increase it gradually.

---

## Example: Require mTLS

By default, Istio uses mTLS between the applications in the mesh, but also accepts traffic without it (`PERMISSIVE`). To accept only mTLS in a namespace:

```yaml
apiVersion: security.istio.io/v1
kind: PeerAuthentication
metadata:
  name: default
  namespace: shop
spec:
  mtls:
    mode: STRICT
```

> [!warning]
> With `STRICT`, applications outside the mesh can no longer call these services directly.

---

## Key Takeaways

- istiod is the control plane
- The data plane is Envoy in sidecar mode. In ambient mode it is ztunnel, with optional Envoy waypoints
- Pilot, Citadel and Galley are now part of istiod
- Istio is configured with its own resources, such as `VirtualService`
- To install it, see [[07 - Installing Istio]]
