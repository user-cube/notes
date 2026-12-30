---
title: 02 - Pod Networking
description: "The network rules that Kubernetes defines for pods, and how they can be implemented with Linux networking."
---

Kubernetes does not include a network for the pods. It defines the rules, and a **network plugin** implements them.

---

## The Rules

- Every pod has its own IP address
- Every pod can communicate with all the pods on the same node
- Every pod can communicate with all the pods on other nodes, **without NAT**

All the containers of a pod share the same IP address.

> [!note]
> These rules describe the default behaviour. We can restrict the traffic with [[12 - Network Policies]].

---

## How It Works

Plugins use features that already exist in Linux. This is a simple solution, made by hand, to show the idea:

| Piece | What it does |
|---|---|
| **Network namespace** | Gives the pod its own interfaces, addresses and routes |
| **Bridge** | A virtual switch in the node, which connects its pods |
| **veth pair** | A virtual cable, with one end in the pod and the other in the bridge |
| **Routes** | Show how to reach the pods on other nodes |

```mermaid
flowchart LR

subgraph N1[Node 1 - 192.168.1.11]
  P1[Pod<br/>10.244.1.2] --- B1[Bridge<br/>10.244.1.1]
  P2[Pod<br/>10.244.1.3] --- B1
end
subgraph N2[Node 2 - 192.168.1.12]
  B2[Bridge<br/>10.244.2.1] --- P3[Pod<br/>10.244.2.2]
end
B1 ---|node network| B2
```

> [!note]
> The commands below need administrator permissions (`root`) on a Linux machine. They create network namespaces to show the idea, not real pods managed by Kubernetes.

---

## 1. Create a Bridge on Each Node

Each node has its own range of addresses for pods. On node 1:

```bash
ip link add v-net-0 type bridge
ip link set dev v-net-0 up
ip addr add 10.244.1.1/24 dev v-net-0
```

---

## 2. Connect Each Pod

```bash
# network namespace of the pod
ip netns add pod-a

# turn on the loopback interface, so that localhost works
ip -n pod-a link set lo up

# create the cable
ip link add veth-a type veth peer name veth-a-br

# connect one end to the pod and the other to the bridge
ip link set veth-a netns pod-a
ip link set veth-a-br master v-net-0

# give the pod an address
ip -n pod-a addr add 10.244.1.2/24 dev veth-a

# bring both ends up
ip -n pod-a link set veth-a up
ip link set veth-a-br up

# send the rest of the traffic to the bridge
ip -n pod-a route add default via 10.244.1.1
```

Pods on the same node can now communicate.

---

## 3. Connect the Nodes

On node 1, we add a route to the pods of node 2:

```bash
ip route add 10.244.2.0/24 via 192.168.1.12
```

And the other way around on node 2:

```bash
ip route add 10.244.1.0/24 via 192.168.1.11
```

The nodes must also be able to forward traffic:

```bash
sysctl -w net.ipv4.ip_forward=1
```

---

## Why We Do Not Do This by Hand

Every node needs a route to all the others, and every new pod needs its own cable and address. This is hard to maintain as the cluster grows.

The routes can be kept in a router shared by the nodes. Network plugins automate the whole process, usually in one of two ways:

| Approach | How it works |
|---|---|
| **Routing** | The routes to the pods are shared between the nodes, for example with BGP |
| **Overlay network** | The traffic between nodes is placed inside other packets, for example with VXLAN |

The container runtime calls these plugins through a standard, the [[03 - Container Network Interface]].

---

## Key Takeaways

- Kubernetes defines the network rules, and a plugin implements them
- Each pod has its own IP address, and reaches the others without NAT
- Plugins automate what we could do with network namespaces, bridges and routes
