---
title: "14 - Validating and Mutating Admission Controllers"
description: "The two types of admission controllers, and how to add your own with webhooks."
tags:
  - kubernetes
  - cka
  - security
---

## The Two Types

| Type | What it does | Example |
|---|---|---|
| **Validating** | Checks the request, and allows or rejects it | `NamespaceLifecycle` rejects a Pod in a namespace that does not exist |
| **Mutating** | Changes the object before it is saved | `DefaultStorageClass` adds the default storage class to a PersistentVolumeClaim that does not set one |

Some controllers do both, such as `AlwaysPullImages`.

**Mutating controllers run first**, and validating ones after. This way, validation sees the final object, with all the changes. If any controller rejects the request, the whole request is rejected.

## Add Your Own

Two of the admission controllers call code written by us:

- `MutatingAdmissionWebhook`
- `ValidatingAdmissionWebhook`

They send the request to a **webhook server**, which can run inside or outside the cluster.

```mermaid
sequenceDiagram
    participant U as User
    participant A as API Server
    participant W as Webhook server
    participant E as etcd
    U->>A: Request
    A->>A: Authenticate and authorize
    A->>W: AdmissionReview (mutating)
    W-->>A: Allowed, with changes
    A->>W: AdmissionReview (validating)
    W-->>A: Allowed or not
    A->>E: Save, if allowed
    A-->>U: Response
```

## How They Communicate

Kubernetes sends an `AdmissionReview` object in JSON, with all the information about the request: the user, the operation and the object itself.

The webhook server answers with another `AdmissionReview`, also in JSON. The `allowed` field says whether the request can continue:

```json
{
  "apiVersion": "admission.k8s.io/v1",
  "kind": "AdmissionReview",
  "response": {
    "uid": "<uid of the request>",
    "allowed": false,
    "status": {
      "message": "Images with the latest tag are not allowed"
    }
  }
}
```

The `uid` has to be the same as in the request. A mutating webhook can also send the changes to make, in the `patch` field.

## Set It Up

### 1. Deploy the Webhook Server

It can be written in any language, as long as it receives and returns `AdmissionReview` objects over HTTPS. Inside the cluster, it is usually a Deployment with a Service in front.

### 2. Create the Webhook Configuration

This tells Kubernetes when to call the webhook, and where it is:

```yaml
apiVersion: admissionregistration.k8s.io/v1
kind: ValidatingWebhookConfiguration
metadata:
  name: pod-policy
webhooks:
  - name: pod-policy.example.com
    clientConfig:
      service:
        namespace: webhook-namespace
        name: webhook-service
        path: /validate
      caBundle: <CA certificate in base64>
    rules:
      - apiGroups: [""]
        apiVersions: ["v1"]
        operations: ["CREATE"]
        resources: ["pods"]
    admissionReviewVersions: ["v1"]
    sideEffects: None
```

- For a mutating webhook, use `kind: MutatingWebhookConfiguration`
- `rules` says which requests are sent to the webhook. Here, only the creation of Pods

If the server is **outside the cluster**, use `url` instead of `service`:

```yaml
    clientConfig:
      url: https://webhook.example.com/validate
```

> [!warning] If the webhook server is down
> By default (`failurePolicy: Fail`), the requests that match the `rules` are rejected while the server does not answer. Set `failurePolicy: Ignore` to let them through without the check.

> [!note] Without a webhook server
> For simpler rules, a `ValidatingAdmissionPolicy` does the validation inside the API server, with no server to maintain. It is stable since Kubernetes 1.30.
