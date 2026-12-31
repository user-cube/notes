---
title: "05 - Certificates API"
description: "Sign the certificates of new users through the Kubernetes API."
tags:
  - kubernetes
  - cka
  - security
  - certificates
---

To give access to a new user, someone has to sign their certificate with the CA. By hand, this means going to the control plane node, where the CA files are.

The Certificates API does it through Kubernetes: the request is an object, and an administrator approves it with `kubectl`.

```mermaid
flowchart LR
    A["User creates<br/>key and CSR"] --> B["Admin creates a<br/>CertificateSigningRequest"] --> C["Admin approves"] --> D["User gets<br/>the certificate"]
```

## 1. The User Creates the Key and the Request

```bash
openssl genrsa -out jane.key 2048
openssl req -new -key jane.key -subj "/CN=jane" -out jane.csr
```

The user sends **only** `jane.csr` to the administrator. The private key is not shared.

## 2. The Administrator Creates the Object

First, convert the request to base64, in a single line:

```bash
cat jane.csr | base64 -w 0
```

```yaml
apiVersion: certificates.k8s.io/v1
kind: CertificateSigningRequest
metadata:
  name: jane
spec:
  signerName: kubernetes.io/kube-apiserver-client
  expirationSeconds: 86400
  usages:
    - client auth
  request: <jane.csr in base64>
```

| Field | What it is |
|---|---|
| `signerName` | Who signs it. This one is for users of the API |
| `expirationSeconds` | How long we **ask** the certificate to last. The minimum is 600. The result can be shorter: the maximum is set in `--cluster-signing-duration`, in the controller manager |
| `usages` | What the certificate can be used for |

Save it as `jane-csr.yaml`, with the base64 text in `request`, and create the object:

```bash
kubectl apply -f jane-csr.yaml
```

Until then, the request is only a file on our machine, and there is nothing to approve.

## 3. The Administrator Approves

```bash
kubectl get csr
kubectl certificate approve jane
```

To refuse it, `kubectl certificate deny jane`.

> [!warning] Check the groups before approving
> `kubectl describe csr jane` shows who is asking and for which groups. Be suspicious of a request for `system:masters`, which has full access. Kubernetes refuses it for this signer.

## 4. Get the Certificate

It is in the `status` of the object, in base64:

```bash
kubectl get csr jane -o jsonpath='{.status.certificate}' | base64 --decode > jane.crt
```

The user can now access the cluster, but has no permissions of their own yet. Give them with [[09 - Role-Based Access Control|RBAC]].

## Who Does the Work

It is the **controller manager**, which has controllers to approve and sign the requests. To sign, it needs the files of the CA, set in two options:

- `--cluster-signing-cert-file`: the certificate of the CA
- `--cluster-signing-key-file`: its private key
