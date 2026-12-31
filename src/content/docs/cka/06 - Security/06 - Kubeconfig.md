---
title: "06 - Kubeconfig"
description: "Configure which clusters kubectl can access, and with which users."
tags:
  - kubernetes
  - cka
  - security
  - kubectl
---

`kubectl` needs the address of the cluster and the certificates of the user. We could write them in every command:

```bash
kubectl get pods \
  --server https://my-kube-playground:6443 \
  --client-key admin.key \
  --client-certificate admin.crt \
  --certificate-authority ca.crt
```

A **kubeconfig** file saves them. By default, `kubectl` uses the file `config`, in the `.kube` folder of our home. To use another:

```bash
kubectl get pods --kubeconfig my-custom-config
```

## Three Sections

| Section | What it has |
|---|---|
| **Clusters** | The clusters we access |
| **Users** | The accounts we use |
| **Contexts** | Which user is used in which cluster |

```mermaid
flowchart LR
    U["User<br/>my-kube-admin"] --> C["Context<br/>my-kube-admin@my-kube-playground"] --> K["Cluster<br/>my-kube-playground"]
```

A kubeconfig does not create users or permissions. It only says which existing ones to use.

## Example

```yaml
apiVersion: v1
kind: Config
current-context: my-kube-admin@my-kube-playground
clusters:
  - name: my-kube-playground
    cluster:
      certificate-authority: /etc/kubernetes/pki/ca.crt
      server: https://my-kube-playground:6443
contexts:
  - name: my-kube-admin@my-kube-playground
    context:
      cluster: my-kube-playground
      user: my-kube-admin
      namespace: finance
users:
  - name: my-kube-admin
    user:
      client-certificate: /home/admin/admin.crt
      client-key: /home/admin/admin.key
```

- `current-context` is the context used by default
- `namespace` is optional, and is the namespace used in that context

It is not created with `kubectl apply`: `kubectl` reads the file directly.

## Commands

```bash
# See the file. Certificates are hidden
kubectl config view
kubectl config view --kubeconfig=my-custom-config

# See and change the context
kubectl config get-contexts
kubectl config current-context
kubectl config use-context prod-user@production

# Change the namespace of the current context
kubectl config set-context --current --namespace=finance
```

`kubectl config -h` shows the others, such as `set-cluster`, `set-credentials` and `delete-context`.

> [!tip] Exam tip: another file
> `use-context` changes the default file. For another one, add `--kubeconfig`:
>
> ```bash
> kubectl config use-context research --kubeconfig /root/my-kube-config
> ```

## Certificates

Paths in the file are relative to the **folder of the kubeconfig**, not to the one where we run `kubectl`. A full path makes it clear which file is used.

The content can also go in the file itself, in base64, which makes the kubeconfig easier to move to another machine. The name of the field ends in `-data`:

| Path to a file | Content in base64 |
|---|---|
| `certificate-authority` | `certificate-authority-data` |
| `client-certificate` | `client-certificate-data` |
| `client-key` | `client-key-data` |

> [!warning]
> A kubeconfig with the content inside gives access to the cluster to anyone who has the file. Do not share it or put it in a Git repository.
