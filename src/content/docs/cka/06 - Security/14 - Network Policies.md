---
title: "14 - Network Policies"
description: "Control which Pods can communicate with each other."
tags:
  - kubernetes
  - cka
  - security
  - networking
---

In Kubernetes, all the Pods have to be able to reach each other, with no extra configuration. By default, everything is allowed.

A **NetworkPolicy** changes this. It belongs to a namespace, and is linked to Pods with labels and selectors.

| Direction | Traffic |
|---|---|
| **Ingress** | That enters the Pod |
| **Egress** | That leaves the Pod |

When a policy selects a Pod, only the traffic it allows is accepted, in the directions it covers. Replies are always allowed: only the start of the connection counts.

Policies **add up**. If several select the same Pod, the traffic allowed by any of them is accepted. A policy cannot block what another one allows.

## Example

Among the Pods, only the API ones can reach the database, on port 3306, as long as no other policy allows more:

```mermaid
flowchart LR
    A["Web Pod"] --> B["API Pod"] -->|"3306, allowed"| C["Database Pod"]
    A -.->|blocked| C
```

```yaml
apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata:
  name: db-policy
spec:
  podSelector:
    matchLabels:
      role: db
  policyTypes:
    - Ingress
  ingress:
    - from:
        - podSelector:
            matchLabels:
              name: api-pod
      ports:
        - protocol: TCP
          port: 3306
```

| Part | What it says |
|---|---|
| `podSelector` | Which Pods the policy protects |
| `policyTypes` | Which directions it covers |
| `ingress.from` | Who can connect |
| `ingress.ports` | To which port and protocol |

- `name: api-pod` is a **label**, not the name of the Pod
- Without a `namespaceSelector`, `podSelector` only selects Pods in the **same namespace** as the policy
- If the API Pods have egress policies, those also have to allow this connection

```bash
kubectl create -f db-policy.yaml
kubectl get networkpolicies
kubectl describe networkpolicy db-policy
```

> [!warning] It depends on the network plugin
> The policies are applied by the network plugin of the cluster, and not all of them support it. Calico and Cilium do, but Flannel on its own does not.
>
> Without support, the policies can still be created, but **do nothing**, and there is no error.

> [!tip] More detail
> The KCNA book has other examples, such as traffic from other namespaces and blocking everything by default: [[kcna/04 - Security/12 - Network Policies|Network Policies]].
