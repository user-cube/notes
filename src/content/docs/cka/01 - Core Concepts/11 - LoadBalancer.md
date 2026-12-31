---
title: "11 - LoadBalancer"
description: "One external address for an application, through the cloud provider."
tags:
  - kubernetes
  - cka
  - networking
  - services
---

A NodePort gives access to an application, but users would have to know the IPs of the nodes and a different port for each application.

With the `LoadBalancer` type, a supported cloud provider creates one of its own load balancers in front of the application, and users get a single address.

## Definition

```yaml
apiVersion: v1
kind: Service
metadata:
  name: frontend
spec:
  type: LoadBalancer
  selector:
    app: frontend
  ports:
    - port: 80
      targetPort: 80
```

> [!warning] Outside a supported cloud
> Without something to create the load balancer, the Service works like a NodePort, and its `EXTERNAL-IP` stays as `<pending>`.
