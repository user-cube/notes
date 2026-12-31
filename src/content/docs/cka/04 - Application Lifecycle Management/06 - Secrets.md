---
title: "06 - Secrets"
description: "Store sensitive values and use them in Pods."
tags:
  - kubernetes
  - cka
  - configuration
  - security
---

Secrets are like [[05 - ConfigMaps|ConfigMaps]], but for sensitive values such as passwords and tokens.

## Create a Secret

From the command line, with the values as they are:

```bash
kubectl create secret generic app-secret \
  --from-literal=DB_HOST=mysql \
  --from-literal=DB_USER=root

kubectl create secret generic app-secret --from-file=/path/to/file
```

With a file, the values in `data` have to be in **base64**:

```bash
echo -n 'mysql' | base64
```

```yaml
apiVersion: v1
kind: Secret
metadata:
  name: app-secret
data:
  DB_HOST: bXlzcWw=
  DB_USER: cm9vdA==
```

```bash
kubectl apply -f secret.yaml
```

> [!tip] Without base64
> With `stringData` instead of `data`, write the values as they are. Kubernetes converts them.

## See the Values

`kubectl describe secret` only shows the keys and the size of the values. To see them:

```bash
kubectl get secret app-secret -o yaml
echo 'bXlzcWw=' | base64 --decode
```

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
        - secretRef:
            name: app-secret
```

### One Value

```yaml
env:
  - name: DB_USER
    valueFrom:
      secretKeyRef:
        name: app-secret
        key: DB_USER
```

### As Files

Each key becomes a file, with the value as its content. The volume goes in the Pod, and `volumeMounts` makes it available in the container:

```yaml
spec:
  containers:
    - name: simple-webapp-color
      image: simple-webapp-color
      volumeMounts:
        - name: app-secret-volume
          mountPath: /etc/app-secrets
          readOnly: true
  volumes:
    - name: app-secret-volume
      secret:
        secretName: app-secret
```

Here, the user is in `/etc/app-secrets/DB_USER`.

> [!warning] Base64 is not encryption
> Anyone who can read the Secret can read the values.
>
> - Do not put Secret files in a Git repository
> - Limit who can read them, with [[09 - Role-Based Access Control|RBAC]]
> - By default they are not encrypted in etcd. Turn on encryption at rest
