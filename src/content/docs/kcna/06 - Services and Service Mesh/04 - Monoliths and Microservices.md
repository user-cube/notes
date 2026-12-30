---
title: 04 - Monoliths and Microservices
description: "The differences between a monolith and microservices, and the problems that appear when an application is divided."
---

- In a **monolith**, all the modules of the application are deployed together
- With **microservices**, the application is divided into small services, which communicate over the network

```mermaid
flowchart LR

subgraph Monolith
  A[Orders + Payments + Catalogue]
end
subgraph Microservices
  O[Orders] --> P[Payments]
  O --> C[Catalogue]
end
```

---

## Comparison

| | Monolith | Microservices |
|---|---|---|
| **Deployment** | Everything at once | Each service separately |
| **Scaling** | The whole application | Only the services that need it |
| **Technology** | Usually the same for everything | Each team can choose its own |
| **Failures** | One problem can stop everything | Can be limited to one service, if the others are prepared for it |
| **Communication** | Calls inside the program | Over the network, which is slower and can fail |
| **Operation** | Simpler | More complex |

---

## Benefits of Microservices

- Smaller services, which are easier to understand
- Faster and more frequent releases
- Teams that work more independently

---

## New Problems

Each service now needs the same things:

- Authentication and authorization
- Encrypted communication
- Logs, metrics and traces
- Retries and time limits

These are called **cross-cutting concerns**, because they affect all the services. Implementing them again in each one, often in different languages, is a lot of repeated work.

There are other challenges too:

| Area | Challenge |
|---|---|
| **Networking** | Many more connections, which can fail |
| **Security** | More traffic to protect |
| **Observability** | One request goes through several services, so it is harder to find a problem |
| **Operations** | Processes made for one application do not work well with dozens of them |

A [[05 - Service Mesh]] solves part of these problems outside the code of the applications.

> [!note]
> Microservices are not always better. For a small team or application, a monolith is usually simpler.

---

## Key Takeaways

- Microservices are deployed and scaled separately
- In exchange, the network, security and operation are more complex
- Cross-cutting concerns should not be implemented again in each service
