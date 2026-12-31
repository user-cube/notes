---
title: "03 - TLS Certificates"
description: "Which certificates a cluster uses, and how to create them with openssl."
tags:
  - kubernetes
  - cka
  - security
  - certificates
---

The components of the cluster use TLS certificates to encrypt the communication and to prove who they are.

> [!note] kubeadm does this for us
> kubeadm creates all these certificates. Creating them by hand helps to understand what each one is for, and to fix problems.

## Which Certificates Exist

In a TLS connection, the **server** always shows a certificate. The **client** only needs one when it uses it to prove who it is, which is what the components of the cluster normally do:

| Component | Server certificate | Client certificate, to talk to |
|---|:---:|---|
| `kube-apiserver` | Yes | etcd and the kubelets |
| etcd | Yes | The other etcd nodes |
| kubelet | Yes | The API server |
| `kube-scheduler` | – | The API server |
| `kube-controller-manager` | – | The API server |
| `kube-proxy` | – | The API server |
| Administrators | – | The API server |

Clients of the API can also use other methods, such as tokens. See [[02 - Authentication]].

They are all signed by a **certificate authority** (CA). Everyone needs the public certificate of the CA to check the others. There can be more than one CA: kubeadm uses a separate one for etcd.

Each certificate has two files. In general, the ones with `key` in the name are **private**, and the `.crt` ones are public.

## Create a Certificate

There are always three steps:

1. Create a private key
2. Create a **certificate signing request** (CSR), with the name of the owner
3. Sign it with the CA

### The CA

It is the first one, and it signs itself. A certificate can only sign others if it says that it is a CA, so we need a file with these options, `ca.cnf`:

```ini
basicConstraints = critical, CA:TRUE
keyUsage = critical, keyCertSign, cRLSign
```

```bash
openssl genrsa -out ca.key 2048
openssl req -new -key ca.key -subj "/CN=KUBERNETES-CA" -out ca.csr
openssl x509 -req -in ca.csr -signkey ca.key -days 3650 -extfile ca.cnf -out ca.crt
```

### An Administrator

This one is used by a client. In `client.cnf`:

```ini
basicConstraints = critical, CA:FALSE
keyUsage = critical, digitalSignature
extendedKeyUsage = clientAuth
```

It is signed by our CA:

```bash
openssl genrsa -out admin.key 2048
openssl req -new -key admin.key -subj "/CN=kube-admin/O=system:masters" -out admin.csr
openssl x509 -req -in admin.csr -CA ca.crt -CAkey ca.key -CAcreateserial \
  -days 365 -extfile client.cnf -out admin.crt
```

To check that the CA is accepted:

```bash
openssl verify -CAfile ca.crt admin.crt
```

| Field | In Kubernetes, it is |
|---|---|
| `CN` (common name) | The **name of the user**. It shows in the audit logs, so choose one that identifies the person |
| `O` (organization) | The **group**. `system:masters` has full access to the cluster |

> [!warning] `O`, not `OU`
> Some examples write the group in `OU`. Kubernetes reads the groups from `O`, so with `OU` the user is not in the group we wanted.
>
> The user can still log in, is always in the `system:authenticated` group, and keeps any permissions given directly to their name.

### The Other Components

They are also clients of the API server. The steps are the same, with fixed names:

| Component | `CN` | `O` |
|---|---|---|
| Scheduler | `system:kube-scheduler` | – |
| Controller manager | `system:kube-controller-manager` | – |
| kube-proxy | `system:kube-proxy` | – |
| kubelet | `system:node:<node-name>` | `system:nodes` |

Each kubelet needs its own certificate, with the name of its node. This is how the API server knows which node it is talking to. See [[08 - Authorization]].

## The API Server Has Several Names

The API server is reached by different names and IPs, and the certificate has to include **all of them**. Otherwise, the connection is refused.

They go in a configuration file, `openssl.cnf`:

```ini
[req]
req_extensions = v3_req
distinguished_name = req_distinguished_name

[req_distinguished_name]

[v3_req]
basicConstraints = critical, CA:FALSE
keyUsage = critical, digitalSignature, keyEncipherment
extendedKeyUsage = serverAuth
subjectAltName = @alt_names

[alt_names]
DNS.1 = kubernetes
DNS.2 = kubernetes.default
DNS.3 = kubernetes.default.svc
DNS.4 = kubernetes.default.svc.cluster.local
IP.1 = 10.96.0.1
IP.2 = 172.17.0.87
```

The IPs are the one of the `kubernetes` Service and the one of the node.

```bash
openssl genrsa -out apiserver.key 2048

openssl req -new -key apiserver.key -subj "/CN=kube-apiserver" \
  -out apiserver.csr -config openssl.cnf

openssl x509 -req -in apiserver.csr -CA ca.crt -CAkey ca.key -CAcreateserial \
  -out apiserver.crt -extensions v3_req -extfile openssl.cnf -days 365
```

## Use a Certificate

In a direct call to the API. The address has to be one of the names or IPs in the certificate of the API server:

```bash
curl https://172.17.0.87:6443/api/v1/pods \
  --key admin.key --cert admin.crt --cacert ca.crt
```

It is easier to keep them in a [[06 - Kubeconfig|kubeconfig]] file.

## Where They Are Configured

**API server**, in the options of its manifest:

| Options | What they are for |
|---|---|
| `--client-ca-file` | CA that signs the certificates of the clients |
| `--tls-cert-file`, `--tls-private-key-file` | Its server certificate |
| `--etcd-cafile`, `--etcd-certfile`, `--etcd-keyfile` | To connect to etcd |
| `--kubelet-client-certificate`, `--kubelet-client-key` | Its **client** certificate, to connect to the kubelets |
| `--kubelet-certificate-authority` | CA that checks the **server** certificate of the kubelets |

> [!note] The kubelet certificate is not checked by default
> Without `--kubelet-certificate-authority`, the API server connects to the kubelets without checking who they are. kubeadm does not set it, because each kubelet creates its own server certificate, not signed by the CA of the cluster.

**etcd**, also in its manifest:

| Options | What they are for |
|---|---|
| `--trusted-ca-file`, `--cert-file`, `--key-file` | Connections from clients |
| `--peer-trusted-ca-file`, `--peer-cert-file`, `--peer-key-file` | Connections between etcd nodes, for high availability |

**kubelet**, in its configuration file. The CA is not at the same level as the others:

| Field | What it is for |
|---|---|
| `authentication.x509.clientCAFile` | CA that signs the certificates of its clients, such as the API server |
| `tlsCertFile`, `tlsPrivateKeyFile` | Its server certificate |

```yaml
authentication:
  x509:
    clientCAFile: /etc/kubernetes/pki/ca.crt
```

To check these files, see [[04 - View Certificate Details]].
