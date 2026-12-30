---
title: 12 - Network Policies
description: "How to restrict the traffic between pods, with ingress and egress rules based on labels."
---

By default, all the pods in a cluster can communicate with each other, with no extra configuration. A **NetworkPolicy** limits this traffic.

| Direction | Traffic |
|---|---|
| **Ingress** | That enters the pod |
| **Egress** | That leaves the pod |

---

## How They Work

A NetworkPolicy belongs to a namespace, and uses labels to choose the pods it protects:

- A pod that is **not selected** by any policy accepts all the traffic
- A pod that is **selected** only accepts what the policies allow, in the directions they cover
- With several policies, everything that at least one of them allows is accepted. There are no deny rules
- Replies to an allowed connection are always accepted

For a connection between two pods, both sides must allow it: the egress of the first and the ingress of the second.

---

## Example

Among the pods, only the API ones can reach the database, and only on port 3306:

```mermaid
flowchart LR

W[web pods] -.->|blocked| DB[(db pods<br/>port 3306)]
A[api pods] -->|allowed| DB
```

```yaml
# db-policy.yaml
apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata:
  name: db-policy
  namespace: shop
spec:
  podSelector:            # pods to protect
    matchLabels:
      role: db
  policyTypes:
    - Ingress
  ingress:
    - from:
        - podSelector:    # pods that can connect
            matchLabels:
              role: api
      ports:
        - protocol: TCP
          port: 3306
```

```bash
kubectl create -f db-policy.yaml
kubectl get networkpolicies -n shop
```

```
NAME        POD-SELECTOR   AGE
db-policy   role=db        10s
```

This policy does not cover egress, so it does not limit the connections that the database pods open.

---

## Traffic From Other Namespaces

A `podSelector` only finds pods in the namespace of the policy. For others, we add a `namespaceSelector`. The position of the `-` changes the meaning:

```yaml
# AND: api pods that are in the prod namespace
- from:
    - namespaceSelector:
        matchLabels:
          kubernetes.io/metadata.name: prod
      podSelector:
        matchLabels:
          role: api
```

```yaml
# OR: any pod in the prod namespace, or api pods in this namespace
- from:
    - namespaceSelector:
        matchLabels:
          kubernetes.io/metadata.name: prod
    - podSelector:
        matchLabels:
          role: api
```

We can also use `ipBlock` for IP address ranges outside the cluster.

---

## Default-Deny Ingress

An empty `podSelector` selects all the pods in the namespace. Without ingress rules, no incoming traffic covered by network policies is allowed:

```yaml
apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata:
  name: default-deny-ingress
  namespace: shop
spec:
  podSelector: {}
  policyTypes:
    - Ingress
```

Then we add policies for the traffic we need.

> [!warning]
> This policy does not block egress. If we also block it, the pods can no longer use the cluster DNS: we have to allow port 53, on UDP and TCP.

---

## What Network Policies Do Not Cover

A network policy is not a complete firewall:

| Case | What happens |
|---|---|
| Traffic between a pod and the node where it runs | Always allowed |
| Pods with `hostNetwork: true` | Depends on the network plugin |
| Protocols other than TCP, UDP and SCTP | Not defined: depends on the network plugin |

---

## Network Plugin Support

Network policies are applied by the **network plugin** of the cluster, and not all of them support it:

| Network plugin | Supports network policies |
|---|:---:|
| Calico | Yes |
| Cilium | Yes |
| Flannel, on its own | No |

> [!warning]
> If the plugin does not support them, we can still create the policies and there is **no error**, but they do nothing. Always test that the traffic is really blocked.

---

## Key Takeaways

- By default, all the pods can communicate
- A policy only affects the pods it selects, in the directions it covers
- Policies only allow traffic; what is not allowed is blocked for the selected pods
- The network plugin must support them
- They do not replace a firewall on the nodes
