---
title: 05 - Serverless
description: "What serverless and Function as a Service mean, their advantages and limits, and how to use them in Kubernetes."
---

With **serverless**, the provider takes care of the servers: creating them, updating them and scaling them. We only take care of our code and its configuration.

There are still servers. We just do not manage them.

---

## Function as a Service

**Function as a Service (FaaS)** is the best known form of serverless. We write small functions, which run when an **event** happens:

```mermaid
flowchart LR

E1[HTTP request] --> F[Function]
E2[New file] --> F
E3[Message in a queue] --> F
F --> R[Database, email, ...]
```

| Provider | Service |
|---|---|
| AWS | Lambda |
| Google Cloud | Cloud Run functions |
| Azure | Functions |

> [!note]
> Serverless is more than functions. There are also services that run containers, such as Google Cloud Run and AWS Fargate, and serverless databases.

---

## Advantages and Limits

| Advantages | Limits |
|---|---|
| We usually pay only for what we use | With constant high load, it can be more expensive |
| Scales automatically, often down to zero | **Cold start**: the first request is slower, because an instance has to start |
| No servers to manage | Limits on the run time and resources |
| Fast to publish | More dependent on one provider (**vendor lock-in**) |

---

## Serverless in Kubernetes

We can also run this type of application in our own cluster:

| Project | What it offers |
|---|---|
| **Knative** | Runs containers that scale down to zero, and handles events. It is a graduated project of the CNCF |
| **OpenFaaS** | Runs functions packaged as containers |

They offer automatic scaling, start applications with events, and manage their versions.

> [!warning]
> In this case, someone still has to manage the cluster. It is serverless for the developers, but not for the platform team.

Example with Knative:

```yaml
apiVersion: serving.knative.dev/v1
kind: Service
metadata:
  name: hello
spec:
  template:
    metadata:
      annotations:
        autoscaling.knative.dev/max-scale: "10"
    spec:
      containers:
        - image: ghcr.io/knative/helloworld-go:latest
          env:
            - name: TARGET
              value: "KCNA"
```

This is not the normal Kubernetes `Service`: the `apiVersion` is different. When there are no requests, Knative removes all the pods, and creates them again when a request arrives.

---

## CloudEvents

Each provider describes events in its own way. **CloudEvents** is a CNCF standard with a common format, which makes it easier to change from one system to another.

---

## Key Takeaways

- In serverless, the provider manages the servers and the scaling
- FaaS runs small functions in response to events
- Knative and OpenFaaS bring this model to Kubernetes
