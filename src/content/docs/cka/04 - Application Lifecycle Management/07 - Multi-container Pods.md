---
title: "07 - Multi-container Pods"
description: "Run several containers in the same Pod: co-located, init and sidecar."
tags:
  - kubernetes
  - cka
  - pods
---

A Pod can have more than one container. They share:

- **The lifecycle**: they are created and deleted together
- **The network**: they reach each other through `localhost`
- **Storage**: they can use the same volumes

## The Three Patterns

| Pattern | Starts | Then |
|---|---|---|
| **Co-located containers** | At the same time as the application, in no guaranteed order | Keep running |
| **Init containers** | Before the application, one at a time | Finish |
| **Sidecar containers** | Before the application, in order | Keep running, and stop after it |

## Co-located Containers

For services that depend on each other and have to run during the whole life of the Pod:

```yaml
apiVersion: v1
kind: Pod
metadata:
  name: simple-webapp
spec:
  containers:
    - name: web-app
      image: web-app
      ports:
        - containerPort: 8080
    - name: main-app
      image: main-app
```

## Init Containers

For steps that have to finish before the application starts, such as preparing files or waiting for something. This example waits until the names `db` and `api` exist in the DNS of the cluster:

```yaml
apiVersion: v1
kind: Pod
metadata:
  name: simple-webapp
spec:
  containers:
    - name: web-app
      image: web-app
      ports:
        - containerPort: 8080
  initContainers:
    - name: db-checker
      image: busybox
      command: ["sh", "-c", "until nslookup db; do sleep 2; done"]
    - name: api-checker
      image: busybox
      command: ["sh", "-c", "until nslookup api; do sleep 2; done"]
```

> [!warning] A name in the DNS does not mean that the service is ready
> The name exists as soon as the Service is created, even with no Pods behind it. To wait for a database, test the connection, for example with `until nc -z db 3306; do sleep 2; done`, or use the command of the database for that, such as `pg_isready`.

- They run in the order of the list
- Each one has to end with success (exit code 0) before the next one starts
- If one fails, the kubelet starts it again until it succeeds. With `restartPolicy: Never`, the Pod is marked as failed instead
- The Pod is only ready after all of them finish

## Sidecar Containers

For a service that supports the application, such as a log shipper. It is an init container with `restartPolicy: Always`:

```yaml
apiVersion: v1
kind: Pod
metadata:
  name: simple-webapp
spec:
  containers:
    - name: web-app
      image: busybox
      command: ["sh", "-c", "while true; do date >> /var/log/app/app.log; sleep 5; done"]
      volumeMounts:
        - name: logs
          mountPath: /var/log/app
  initContainers:
    - name: log-shipper
      image: busybox
      command: ["sh", "-c", "touch /var/log/app/app.log; tail -f /var/log/app/app.log"]
      restartPolicy: Always
      volumeMounts:
        - name: logs
          mountPath: /var/log/app
  volumes:
    - name: logs
      emptyDir: {}
```

Here, the application writes to a file in a shared volume, and the sidecar reads it. A real one would send the lines to another system. To see them: `kubectl logs simple-webapp -c log-shipper`.

- The kubelet waits until it has **started**, not until it is ready. If it has a `startupProbe`, it waits for that
- Its `readinessProbe` counts for the ready state of the Pod
- It always restarts, whatever the `restartPolicy` of the Pod is
- It stops after the main containers

They appeared in version 1.28 and have been stable since version 1.33.

## Restart Policy

`spec.restartPolicy` says what the kubelet does when a container ends:

| Value | Restarts the container |
|---|---|
| `Always` (default) | Always |
| `OnFailure` | Only if it fails (exit code other than 0) |
| `Never` | Never |

The kubelet restarts the **container**, in the same Pod and on the same node. It waits longer after each failure, which shows as `CrashLoopBackOff`. The Pod itself is never restarted, only replaced by a new one.

> [!tip] Exam tip: logs of an init container
> `kubectl logs simple-webapp -c db-checker`
