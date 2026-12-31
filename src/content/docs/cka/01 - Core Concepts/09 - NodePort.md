---
title: "09 - NodePort"
description: "Expose an application on a port of every node."
tags:
  - kubernetes
  - cka
  - networking
  - services
---

A NodePort Service makes an application reachable on a port of the nodes. By default, that port has to be between **30000 and 32767**.

## The Three Ports

| Field | What it is | If you leave it out |
|---|---|---|
| `port` | The port of the Service | It is the only **required** one |
| `targetPort` | The port of the Pod | Takes the value of `port` |
| `nodePort` | The port opened on the nodes | Gets a free port from the range |

```mermaid
flowchart LR
    U["User"] -->|"nodePort 30080"| N["Node"] -->|"port 80"| S["Service"] -->|"targetPort 80"| P["Pod"]
```

## Definition

```yaml
apiVersion: v1
kind: Service
metadata:
  name: myapp-service
spec:
  type: NodePort
  selector:
    app: myapp
  ports:
    - port: 80
      targetPort: 80
      nodePort: 30080
```

`ports` is a list, so one Service can have several port mappings. When it has more than one, each needs a `name`.

## Linking to Pods

The Service finds its Pods with **labels and selectors**: the `selector` has to match the labels of the Pods.

- **Several Pods match**: the Service balances the traffic between them. With the default kube-proxy mode, it picks one at random **for each connection**, not for each HTTP request. A connection that stays open can carry many requests to the same Pod
- **Keeping a client on the same Pod**: set `sessionAffinity: ClientIP`. It lasts while that Pod is available, for a maximum time that is 3 hours by default (`timeoutSeconds`)
- **Pods on several nodes**: Kubernetes opens the same port on all the nodes, so the application is reachable through any of them, even one that is not running the Pod
