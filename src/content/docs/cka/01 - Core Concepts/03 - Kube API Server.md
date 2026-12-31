---
title: "03 - Kube API Server"
description: "The entry point of the cluster and the only component that talks to etcd."
tags:
  - kubernetes
  - cka
---

Every request to the Kubernetes API goes through the kube-apiserver, whether it comes from `kubectl` or from another component. Traffic to the applications running in the cluster does not. It is the **only component that communicates directly with etcd**.

## What Happens to a Request

This is a simplified view of a request that creates a resource:

| Step | What it answers or does |
|---|---|
| 1. **Authentication** | Who is making the request? |
| 2. **Authorization** | Is this identity allowed to do this operation? |
| 3. **Admission control** | Can change the request or reject it |
| 4. **Validation** | Is the object valid? |
| 5. **Storage** | Saves the object in etcd |
| 6. **Response** | Returns the result to the client |

> [!note] Not every request follows all the steps
> - Admission control does not act on requests that only read objects
> - Not every request reaches etcd: some reads come from the API server's cache, `/version` does not need it, and requests such as `kubectl logs` are forwarded to the kubelet

## Example: Creating a Pod

```mermaid
sequenceDiagram
    participant U as User
    participant A as API Server
    participant E as etcd
    participant S as Scheduler
    participant K as Kubelet
    U->>A: Create Pod
    A->>A: Authenticate, authorize, admit, validate
    A->>E: Save Pod
    A-->>U: Pod created
    S->>A: Finds a Pod with no node
    S->>A: Assigns a node
    A->>E: Update Pod
    K->>A: Finds a Pod for its node
    K->>K: Start the containers
    K->>A: Report status
    A->>E: Update status
```

- The **scheduler** decides which node the Pod goes to
- The **kubelet** on that node starts the Pod and reports back to the API server

## Certificates

The control plane components communicate with each other over TLS, so the API server needs certificates to connect to them, including etcd and the kubelets.

## How It Is Deployed

| Setup | How it runs | Where the configuration is |
|---|---|---|
| **kubeadm** | As a Pod in `kube-system` | `/etc/kubernetes/manifests/kube-apiserver.yaml` |
| **Manual** | You download the binary and run it as a service | The service file, for example in `/etc/systemd/system/` |
