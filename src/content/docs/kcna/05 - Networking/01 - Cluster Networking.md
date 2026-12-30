---
title: 01 - Cluster Networking
description: "What each node needs to join the network of the cluster, and which ports must be open."
---

The nodes of a cluster must be able to communicate with each other. This note covers the network of the **nodes**. For the pods, see [[02 - Pod Networking]].

---

## Node Requirements

Each node needs:

- At least one network interface, connected to a network that reaches the other nodes
- An IP address on that interface
- A unique hostname
- A unique MAC address

> [!note]
> Virtual machines created by cloning can end up with the same hostname, MAC address or machine ID. This causes problems that are hard to diagnose, so check them before installing Kubernetes.

Useful commands on the node:

```bash
ip addr          # interfaces, IP and MAC addresses
ip route         # routes
hostname         # name of the node
ss -tlnp         # ports in use
```

---

## Ports

These are the default ports. A firewall between the nodes must allow the ones that are used.

**Control plane nodes**

| Port | Component | Used by |
|---|---|---|
| 6443 | kube-apiserver | Users and all the components |
| 2379 | etcd, clients | kube-apiserver |
| 2380 | etcd, communication between members | Other etcd members |
| 10250 | kubelet | kube-apiserver |
| 10257 | kube-controller-manager | Itself |
| 10259 | kube-scheduler | Itself |

**Worker nodes**

| Port | Component | Used by |
|---|---|---|
| 10250 | kubelet | kube-apiserver |
| 10256 | kube-proxy, health check | Load balancers |
| 30000-32767 | NodePort Services | Clients of the applications |

> [!tip]
> Port 2380 is only needed between etcd members, when there is more than one.

> [!note]
> The network plugin may need other ports. For example, Flannel uses UDP port 8472 by default on Linux.

---

## Key Takeaways

- Each node needs an IP address, and a unique hostname and MAC address
- The API server uses port 6443, etcd uses 2379 and 2380, and the kubelet uses 10250
- NodePort Services use the range 30000-32767
