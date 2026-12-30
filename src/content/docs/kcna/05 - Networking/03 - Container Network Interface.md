---
title: 03 - Container Network Interface
description: "What CNI defines, how the container runtime uses the plugins, and where they are configured."
---

The **Container Network Interface (CNI)** is a standard that defines how a container runtime and a network plugin work together. Any runtime that follows it can use any compatible plugin.

---

## Who Does What

| Container runtime | Network plugin |
|---|---|
| Creates the network namespace | Creates the interface of the container |
| Finds out which network to use | Assigns the IP address |
| Calls the plugin when a container is **added** or **removed** | Sets the routes, and cleans everything up at the end |
| Sends the configuration in JSON | Returns the result |

```mermaid
sequenceDiagram

participant K as kubelet
participant R as Container runtime
participant P as Network plugin

K->>R: Create the pod
R->>R: Create the network namespace
R->>P: ADD
P->>P: Create the interface, address and routes
P-->>R: IP address of the pod
R-->>K: Pod network ready
Note over K,P: When the pod is deleted
R->>P: DEL
```

In Kubernetes this happens once for each **pod**, because its containers share the network.

---

## Where It Is Configured

| Folder | Content |
|---|---|
| `/opt/cni/bin` | The plugins, which are programs |
| `/etc/cni/net.d` | The configuration: which plugin to use and how |

```bash
ls /opt/cni/bin
```

```
bandwidth  bridge  dhcp  firewall  host-local  ipvlan  loopback  macvlan  portmap  ptp  tuning  vlan
```

```bash
ls /etc/cni/net.d
```

```
10-bridge.conflist
```

> [!warning]
> If there are several configuration files, the first one in alphabetical order is normally used. A file left by an old plugin can be used by mistake.

> [!note]
> These are the usual folders, and the container runtime reads them. Before Kubernetes 1.24, the kubelet also had options to set them.

---

## Example Configuration

```json
{
  "cniVersion": "1.0.0",
  "name": "my-network",
  "plugins": [
    {
      "type": "bridge",
      "bridge": "cni0",
      "isGateway": true,
      "ipMasq": true,
      "ipam": {
        "type": "host-local",
        "ranges": [[{ "subnet": "10.244.1.0/24" }]],
        "routes": [{ "dst": "0.0.0.0/0" }]
      }
    }
  ]
}
```

| Field | Meaning |
|---|---|
| `type` | Program to run, from `/opt/cni/bin` |
| `isGateway` | The bridge gets an IP address, to work as the gateway of the pods |
| `ipMasq` | Traffic that leaves this network uses the address of the node |
| `ipam` | How the IP addresses are assigned. Here, `host-local` manages a range on each node |

This example only connects the pods on one node. We normally do not write these files: the plugin we install creates them.

> [!warning]
> With `ipMasq: true`, all the traffic that leaves this range uses the address of the node, including traffic to pods on other nodes. A network with several nodes must keep the original address between pods, to respect the *without NAT* rule in [[02 - Pod Networking]].

---

## Common Plugins

| Plugin | Notes |
|---|---|
| **Calico** | Routing or overlay, with network policies |
| **Cilium** | Based on eBPF, with network policies and observability |
| **Flannel** | Simple overlay. On its own, it does not support network policies |

They are usually installed with a manifest or a Helm chart, and run as a DaemonSet, with a pod on each node. See [[07 - DaemonSets]].

> [!tip]
> In a new cluster with no plugin, the nodes stay `NotReady` and the CoreDNS pods stay `Pending`. This is normal until we install one.

---

## Key Takeaways

- CNI defines how runtimes and network plugins work together
- The container runtime calls the plugin when a pod is created or removed
- Plugins are in `/opt/cni/bin`, and their configuration in `/etc/cni/net.d`
