---
title: 04 - Cluster DNS
description: "How pods find Services by name, how the names are built, and how CoreDNS works."
---

The IP addresses of pods change every time they are replaced. Instead of using them, we create a **Service**, which has a stable address, and reach it by **name**.

The cluster has its own DNS server for these names. The names of the nodes are not part of it: they are usually managed by the DNS of the organization.

---

## CoreDNS

**CoreDNS** is the usual DNS server of a cluster. kubeadm installs it by default. In a manual installation, we have to install it ourselves.

```bash
kubectl get deployment,service -n kube-system -l k8s-app=kube-dns
```

```
NAME                      READY   UP-TO-DATE   AVAILABLE   AGE
deployment.apps/coredns   2/2     2            2           5d

NAME               TYPE        CLUSTER-IP   EXTERNAL-IP   PORT(S)                  AGE
service/kube-dns   ClusterIP   10.96.0.10   <none>        53/UDP,53/TCP,9153/TCP   5d
```

> [!note]
> CoreDNS replaced an older server called kube-dns. The Service and the label keep the old name, for compatibility.

---

## Service Names

When we create a Service, CoreDNS starts to answer for its name:

```
web  .  shop  .  svc  .  cluster.local
│       │        │       │
│       │        │       └─ cluster domain (default)
│       │        └─ type: Service
│       └─ namespace
└─ service name
```

| From | Name we can use |
|---|---|
| The same namespace | `web` |
| Another namespace | `web.shop` |
| Anywhere in the cluster | `web.shop.svc.cluster.local` |

The last one is the full name, or **FQDN** (Fully Qualified Domain Name).

For a normal Service, the name points to the address of the Service. For a **headless** Service (`clusterIP: None`), it points to the addresses of the pods.

---

## Pod Names

A pod can also have a name, based on its IP address with `-` instead of `.`:

```
10-244-1-5.shop.pod.cluster.local
```

This depends on the `pods` option of CoreDNS:

| Value | What it does |
|---|---|
| `disabled` | Does not answer for these names. It is the default of CoreDNS |
| `insecure` | Answers with the address written in the name, **without checking** that the pod exists. kubeadm uses this one |
| `verified` | Only answers if there is a pod with that address in the namespace |

> [!warning]
> With `insecure`, an answer for `10-244-1-5.shop.pod.cluster.local` does not prove that the pod exists.

> [!note]
> These names are not very useful in practice, because we need to know the address to write them. Use a Service instead.

---

## Configuration of the Pods

The kubelet configures each pod to use the cluster DNS:

```bash
kubectl exec web-pod -n shop -- cat /etc/resolv.conf
```

```
nameserver 10.96.0.10
search shop.svc.cluster.local svc.cluster.local cluster.local
options ndots:5
```

- `nameserver` is the address of the `kube-dns` Service
- `search` lists the endings to try. This is why short names such as `web` work

---

## Configuration of CoreDNS

It is in a ConfigMap, in a file called `Corefile`:

```bash
kubectl get configmap coredns -n kube-system -o yaml
```

This is a simplified version of the one that kubeadm creates:

```
.:53 {
    errors
    health
    ready
    kubernetes cluster.local in-addr.arpa ip6.arpa {
       pods insecure
       fallthrough in-addr.arpa ip6.arpa
       ttl 30
    }
    forward . /etc/resolv.conf
    cache 30
    loop
    reload
    loadbalance
}
```

| Line | Purpose |
|---|---|
| `kubernetes cluster.local` | Answers for the names of the cluster |
| `pods insecure` | Answers for the names of the pods, without checking that they exist |
| `forward` | Sends the other names, such as `example.com`, to the DNS servers of the node |

---

## Test the DNS

```bash
kubectl run dns-test --image=busybox:1.36 --rm -it --restart=Never -- \
  nslookup web.shop.svc.cluster.local
```

```
Server:    10.96.0.10
Address:   10.96.0.10:53

Name:      web.shop.svc.cluster.local
Address:   10.96.45.12
```

---

## Key Takeaways

- Services have a DNS name; use it instead of the addresses of the pods
- The full name is `<service>.<namespace>.svc.cluster.local`
- CoreDNS is the usual DNS server, behind a Service called `kube-dns`
