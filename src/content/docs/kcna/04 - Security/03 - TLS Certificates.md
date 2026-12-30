---
title: 03 - TLS Certificates
description: "How certificates identify users and components in Kubernetes, how to create them with openssl, and which ones a cluster needs."
---

The components of Kubernetes use **TLS certificates** to encrypt the communication and prove who they are. Users can use them too.

| Type | Purpose |
|---|---|
| **CA certificate** | Used to check the certificates signed by the CA. Whoever trusts the CA trusts them |
| **Server certificate** | Proves the identity of a server, such as the API server |
| **Client certificate** | Proves the identity of a client, such as a user or the scheduler |

> [!tip]
> We rarely create them by hand. kubeadm creates the ones the cluster needs, mostly in `/etc/kubernetes/pki`. Doing it once with `openssl` helps to understand how they work.

---

## 1. Create the CA

First we create a private key, and then a certificate signed by that same key:

```bash
openssl genrsa -out ca.key 2048
openssl req -x509 -new -key ca.key -subj "/CN=kubernetes-ca" -days 3650 -out ca.crt
```

> [!warning]
> Whoever has `ca.key` can create a valid certificate for any user, including administrators. Keep it in a safe place. Only `ca.crt` is shared.

---

## 2. Create a User Certificate

```bash
# private key
openssl genrsa -out admin.key 2048

# signing request, with the user and the group
openssl req -new -key admin.key -subj "/O=system:masters/CN=kube-admin" -out admin.csr

# certificate signed by the CA
openssl x509 -req -in admin.csr -CA ca.crt -CAkey ca.key -CAcreateserial -days 365 -out admin.crt
```

Kubernetes reads the identity from the certificate:

| Field | Meaning in Kubernetes |
|---|---|
| `CN` (Common Name) | User name. It appears in the audit logs, so it should identify the person |
| `O` (Organization) | Group. There can be more than one |

What makes this user an administrator is the group `system:masters`, not the name.

> [!warning]
> `system:masters` has full access, which RBAC cannot restrict. Kubernetes also has no way to revoke a client certificate: it is valid until it expires. For daily use, prefer short-lived credentials and a group with only the permissions needed.

---

## 3. Use the Certificate

```bash
curl https://<api-server>:6443/api/v1/pods \
  --cacert ca.crt --cert admin.crt --key admin.key
```

In practice we store these values in a kubeconfig file. See [[04 - Kubeconfig]].

---

## Component Certificates

The components that connect to the API server can also use client certificates, with names that Kubernetes expects:

| Component | `CN` | `O` |
|---|---|---|
| Scheduler | `system:kube-scheduler` | |
| Controller manager | `system:kube-controller-manager` | |
| Kubelet | `system:node:<node-name>` | `system:nodes` |

These are the main connections in the cluster:

```mermaid
flowchart LR

U[Users] --> API[kube-apiserver]
S[Scheduler] --> API
CM[Controller manager] --> API
K1[kubelet] --> API
API --> ETCD[(etcd)]
API --> K2[kubelet API]
```

In each arrow, the client starts the connection and the server presents its certificate. The API server is a server for most components, but a client of etcd and of the kubelets.

---

## API Server

Clients reach the API server through several names and IP addresses. All of them must be in its certificate, in the **Subject Alternative Names** (SAN):

```ini
# san.cnf
subjectAltName = DNS:kubernetes, DNS:kubernetes.default, DNS:kubernetes.default.svc, DNS:kubernetes.default.svc.cluster.local, IP:10.96.0.1, IP:192.168.1.10
extendedKeyUsage = serverAuth
```

```bash
openssl genrsa -out apiserver.key 2048
openssl req -new -key apiserver.key -subj "/CN=kube-apiserver" -out apiserver.csr
openssl x509 -req -in apiserver.csr -CA ca.crt -CAkey ca.key -CAcreateserial \
  -days 365 -extfile san.cnf -out apiserver.crt
```

If we use a name or IP address that is not there, the client shows an error:

```
x509: certificate is valid for 10.96.0.1, 192.168.1.10, not 192.168.1.20
```

The certificates are set in the options of the API server:

| Option | Purpose |
|---|---|
| `--client-ca-file` | CA used to check the client certificates |
| `--tls-cert-file`, `--tls-private-key-file` | Its own server certificate and key |
| `--etcd-cafile`, `--etcd-certfile`, `--etcd-keyfile` | Connection to etcd |
| `--kubelet-client-certificate`, `--kubelet-client-key` | Identify the API server when it connects to the kubelets |
| `--kubelet-certificate-authority` | CA used to check the server certificates of the kubelets |

> [!warning]
> By default, the API server does **not** check the certificate of the kubelet: it needs `--kubelet-certificate-authority`. Without it the connection is encrypted, but the API server cannot be sure that it is talking to the real kubelet.

---

## etcd and kubelet

**etcd**: with several members, each one also needs a **peer** certificate, to communicate with the others.

**kubelet**: it has two roles on each node:

- **Server**: it has an HTTPS API, which the API server uses, for example, to get logs or run `kubectl exec`
- **Client**: it connects to the API server as `system:node:<node-name>`, in the group `system:nodes`. This identity lets Kubernetes limit what each node can do. See [[06 - Authorization]]

---

## Check a Certificate

```bash
openssl x509 -in admin.crt -noout -subject -issuer -enddate
```

In clusters created with kubeadm, we can see when the certificates it manages expire:

```bash
kubeadm certs check-expiration
```

---

## Key Takeaways

- Components trust a certificate because they trust the CA that signed it
- In a client certificate, `CN` is the user and `O` is the group
- The API server certificate must include every name and IP address used to reach it
- The private key of the CA must be protected
- Encrypting a connection is not the same as checking who is on the other side
