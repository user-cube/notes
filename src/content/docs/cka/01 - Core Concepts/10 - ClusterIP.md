---
title: "10 - ClusterIP"
description: "A stable internal address for a group of Pods."
tags:
  - kubernetes
  - cka
  - networking
  - services
---

Pod IPs are not static: a Pod gets a new one every time it is recreated. We cannot rely on them for communication, and a single Pod IP cannot balance traffic between several Pods.

A ClusterIP Service solves both. It groups the Pods and gives them **one IP and one DNS name**, which the other components use to reach them.

## Definition

ClusterIP is the default type, so `type` is optional. The link to the Pods is made with labels and selectors.

```yaml
apiVersion: v1
kind: Service
metadata:
  name: backend
spec:
  type: ClusterIP
  selector:
    app: backend
  ports:
    - port: 80
      targetPort: 80
```

Other Pods in the same namespace can now reach it at `http://backend`. From another namespace, use `backend.<namespace>`.
