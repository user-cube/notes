---
title: 01 - Application Delivery Fundamentals
description: "What continuous integration, delivery and deployment mean, and the common ways to publish a new version."
---

**Application delivery** is everything that happens between writing the code and having it running for the users. The goal is to do it often, quickly and with few risks, so we automate as much as possible.

---

## CI and CD

```mermaid
flowchart LR

C[Code] --> B[Build] --> T[Test] --> I[Image] --> S[Staging] --> A{Approval} --> P[Production]
```

| Term | Meaning |
|---|---|
| **Continuous Integration (CI)** | Each change is built and tested automatically. In cloud native applications, the result is usually a container image |
| **Continuous Delivery (CD)** | Each change that passes the tests is **ready** for production, but a person decides when to publish it |
| **Continuous Deployment (CD)** | Each change that passes the tests goes to production **automatically** |

> [!warning]
> The abbreviation CD is used for both. The difference is in the last step: with continuous deployment, nobody has to approve it. In the diagram, the approval disappears.

---

## Advantages

- **Problems are found early**, before they reach production
- **Fewer manual steps**, so fewer mistakes
- **Small and frequent changes**, which are easier to understand and undo

---

## Ways to Publish a New Version

| Strategy | How it works | Advantage | Disadvantage |
|---|---|---|---|
| **Recreate** | Stops the old version, then starts the new one | Simple. The two never run together | The application stops for some time |
| **Rolling update** | Replaces the pods little by little | No stop, if the application is prepared | Both versions run together for some time |
| **Blue/green** | Starts the new version next to the old one, and changes all the traffic at once | Going back is fast | Needs twice the resources for some time |
| **Canary** | Sends a small part of the traffic to the new version, and increases it gradually | A problem affects few users | More complex, and needs good metrics |

A Deployment supports the first two directly. See [[05 - Rolling Updates and Rollbacks]].

We can do the others with normal Kubernetes objects:

- **Blue/green**: two Deployments, and we change the `selector` of the Service from one to the other
- **Simple canary**: two Deployments behind the same Service. With 9 pods of the old version and 1 of the new one, about 10% of the traffic goes to the new one

Tools such as **Argo Rollouts** and **Flagger**, or a [[05 - Service Mesh]], are not required, but help to automate the steps, check the metrics and control the exact percentage of traffic.

---

## Helm and Kustomize

An application usually needs different settings in each environment. These two tools avoid copying the files:

| | Helm | Kustomize |
|---|---|---|
| **How it works** | Templates, filled in with values | Normal YAML files, with changes applied on top |
| **Packages to share** | Yes, called **charts** | No |
| **Included in `kubectl`** | No | Yes: `kubectl apply -k` |

---

## GitOps

With [[02 - GitOps]], the configuration of the applications is in Git. This way we know who changed what and when, and we can go back to an earlier version.

---

## Key Takeaways

- CI builds and tests each change
- Continuous delivery needs an approval to publish; continuous deployment does not
- Rolling updates are the default in a Deployment. Blue/green and canary are possible with normal objects, and other tools make them easier
