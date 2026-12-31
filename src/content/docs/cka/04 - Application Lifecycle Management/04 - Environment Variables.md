---
title: "04 - Environment Variables"
description: "The ways to define environment variables in a Pod."
tags:
  - kubernetes
  - cka
  - configuration
---

In a Pod, environment variables go in `env`, a list with a `name` and a `value`:

```yaml
apiVersion: v1
kind: Pod
metadata:
  name: simple-webapp-color
spec:
  containers:
    - name: simple-webapp-color
      image: simple-webapp-color
      ports:
        - containerPort: 8080
      env:
        - name: APP_COLOR
          value: pink
```

It is the same as `docker run -e APP_COLOR=pink simple-webapp-color`.

## Values from Other Objects

The value can also come from a [[05 - ConfigMaps|ConfigMap]] or a [[06 - Secrets|Secret]], with `valueFrom` instead of `value`:

```yaml
env:
  - name: APP_COLOR
    valueFrom:
      configMapKeyRef:
        name: app-config
        key: APP_COLOR
  - name: DB_PASSWORD
    valueFrom:
      secretKeyRef:
        name: app-secret
        key: DB_PASSWORD
```
