---
title: 04 - Kubeconfig
description: "How the kubeconfig file stores clusters, users and contexts, and how to switch between them."
---

To talk to the cluster, `kubectl` needs its address and our credentials. We could write them in every command:

```bash
kubectl get pods --server https://192.168.1.10:6443 \
  --certificate-authority ca.crt --client-certificate admin.crt --client-key admin.key
```

A **kubeconfig** file stores them for us.

---

## Which File Is Used?

`kubectl` looks for it in this order:

1. The `--kubeconfig` option
2. The `KUBECONFIG` environment variable, which can list several files. They are combined into one configuration
3. `$HOME/.kube/config`

```bash
kubectl get pods --kubeconfig my-config
```

---

## Structure

| Section | Content |
|---|---|
| `clusters` | The clusters: address and CA certificate |
| `users` | The credentials |
| `contexts` | Combine a cluster and a user, and optionally a namespace |

```yaml
apiVersion: v1
kind: Config

clusters:
  - name: production
    cluster:
      server: https://192.168.1.10:6443
      certificate-authority: /home/me/certs/ca.crt

users:
  - name: prod-user
    user:
      client-certificate: /home/me/certs/prod-user.crt
      client-key: /home/me/certs/prod-user.key

contexts:
  - name: prod-user@production
    context:
      cluster: production
      user: prod-user
      namespace: shop

current-context: prod-user@production
```

`current-context` is the one used by default. The three sections are lists, so one file can have several clusters and users.

> [!note]
> A context does not create users or give permissions. It only says which existing credentials to use with which cluster.

---

## Commands

```bash
kubectl config get-contexts                            # list the contexts
kubectl config current-context                         # show the one in use
kubectl config use-context prod-user@production        # switch to another
kubectl config set-context --current --namespace=shop  # change its namespace
kubectl config view                                    # show the configuration
```

Example of `get-contexts` with two clusters:

```
CURRENT   NAME                   CLUSTER       AUTHINFO    NAMESPACE
          dev-user@development   development   dev-user
*         prod-user@production   production    prod-user   shop
```

---

## Certificates in the File

Relative paths are read from the folder of the kubeconfig file, which can break when we move it. It is better to use **full paths**, or to include the certificates in the file, in base64:

```yaml
clusters:
  - name: production
    cluster:
      server: https://192.168.1.10:6443
      certificate-authority-data: <base64>
```

```bash
base64 < ca.crt | tr -d '\n'
```

The fields for the user are `client-certificate-data` and `client-key-data`.

> [!warning]
> Base64 is not encryption: whoever has the file has our access. We should also not use kubeconfig files from sources we do not trust, because they can run commands on our machine.

---

## Key Takeaways

- A kubeconfig has clusters, users and contexts
- A context combines a cluster, a user and an optional namespace
- The default file is `$HOME/.kube/config`
- The file contains credentials, so it must be protected
