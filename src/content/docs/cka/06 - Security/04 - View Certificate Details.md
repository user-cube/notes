---
title: "04 - View Certificate Details"
description: "Check the certificates of a cluster and find problems with them."
tags:
  - kubernetes
  - cka
  - security
  - certificates
---

## 1. Find the Files

On a kubeadm cluster, the paths are in the manifest of the API server:

```bash
grep -E 'file|certificate' /etc/kubernetes/manifests/kube-apiserver.yaml
```

They are normally in `/etc/kubernetes/pki`.

## 2. Read the Certificate

```bash
openssl x509 -in /etc/kubernetes/pki/apiserver.crt -text -noout
```

```text
Certificate:
    Data:
        Issuer: CN=kubernetes
        Validity
            Not Before: Feb 11 05:39:19 2026 GMT
            Not After : Feb 11 05:39:20 2027 GMT
        Subject: CN=kube-apiserver
        X509v3 extensions:
            X509v3 Subject Alternative Name:
                DNS:master, DNS:kubernetes, DNS:kubernetes.default,
                DNS:kubernetes.default.svc, DNS:kubernetes.default.svc.cluster.local,
                IP Address:10.96.0.1, IP Address:172.17.0.27
```

| Field | What to check |
|---|---|
| `Subject` | The name (`CN`) and the group (`O`) are right |
| `Subject Alternative Name` | All the names and IPs of the server are there |
| `Not After` | It has not expired |
| `Issuer` | It was signed by the right CA |

## The Main Certificates

In `/etc/kubernetes/pki`, on a kubeadm cluster:

| File | `CN` | Signed by |
|---|---|---|
| `ca.crt` | `kubernetes` | Itself |
| `apiserver.crt` | `kube-apiserver` | `kubernetes` |
| `apiserver-kubelet-client.crt` | `kube-apiserver-kubelet-client` | `kubernetes` |
| `apiserver-etcd-client.crt` | `kube-apiserver-etcd-client` | `etcd-ca` |
| `etcd/ca.crt` | `etcd-ca` | Itself |

## Expiration

The certificates that kubeadm creates last **1 year**, and the CA ones 10 years. To see all the dates at once:

```bash
sudo kubeadm certs check-expiration
```

`kubeadm upgrade` renews them. To renew them without an upgrade:

```bash
sudo kubeadm certs renew all
```

Then restart the control plane components, so that they use the new ones.

> [!warning] `kubectl` stops working later?
> `admin.conf` is also renewed, but the copy in the `.kube` folder of our home is not. Copy it again on that machine:
>
> ```bash
> sudo cp -i /etc/kubernetes/admin.conf $HOME/.kube/config
> sudo chown $(id -u):$(id -g) $HOME/.kube/config
> ```

## 3. Look at the Logs

With kubeadm, the components are Pods:

```bash
kubectl logs etcd-<node-name> -n kube-system
```

If the API server or etcd is down, `kubectl` does not work. Use the container runtime on the node:

```bash
crictl ps -a
crictl logs <container-id>
```

If they run as services, use `journalctl -u etcd.service`.

> [!tip] Exam tip: common errors
> - **Wrong path** in the manifest: `no such file or directory`
> - **Certificate signed by another CA**: `certificate signed by unknown authority`
> - **Expired**: `certificate has expired or is not yet valid`
> - **Name missing**: `certificate is valid for ..., not ...`
