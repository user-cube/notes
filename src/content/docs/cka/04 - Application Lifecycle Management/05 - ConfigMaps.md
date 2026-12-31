---
title: "05 - ConfigMaps"
description: "Keep the configuration of an application outside the Pod."
tags:
  - kubernetes
  - cka
  - configuration
---

A ConfigMap stores configuration as pairs of keys and values, outside the Pod definition. There are two steps: create it, and use it in a Pod.

## Create a ConfigMap

From the command line:

```bash
# With the values in the command
kubectl create configmap app-config \
  --from-literal=APP_COLOR=blue \
  --from-literal=APP_MODE=prod

# With the values from a file
kubectl create configmap app-config --from-file=/path/to/file
```

With a file, the recommended way:

```yaml
apiVersion: v1
kind: ConfigMap
metadata:
  name: app-config
data:
  APP_COLOR: blue
  APP_MODE: prod
```

```bash
kubectl apply -f configmap.yaml
kubectl get configmaps
kubectl describe configmap app-config
```

A ConfigMap has `data` instead of `spec`.

## Use It in a Pod

### All the Values as Environment Variables

```yaml
apiVersion: v1
kind: Pod
metadata:
  name: simple-webapp-color
spec:
  containers:
    - name: simple-webapp-color
      image: simple-webapp-color
      envFrom:
        - configMapRef:
            name: app-config
```

### One Value

```yaml
env:
  - name: APP_COLOR
    valueFrom:
      configMapKeyRef:
        name: app-config
        key: APP_COLOR
```

### As Files

Each key becomes a file, with the value as its content:

```yaml
spec:
  containers:
    - name: simple-webapp-color
      image: simple-webapp-color
      volumeMounts:
        - name: app-config-volume
          mountPath: /etc/config
  volumes:
    - name: app-config-volume
      configMap:
        name: app-config
```

> [!note] When the ConfigMap changes
> Files are updated after a while, unless they are mounted with `subPath`. Environment variables are not: restart the Pods, for example with `kubectl rollout restart deployment/myapp`.
