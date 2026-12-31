---
title: "02 - ETCD in Kubernetes"
description: "What Kubernetes stores in etcd and how it is deployed."
tags:
  - kubernetes
  - cka
  - etcd
---

etcd holds the state of the whole cluster: nodes, Pods, configurations, Secrets, roles and everything else we see with `kubectl get`.

Every change to the cluster is saved here. A change is only complete **once it is in etcd**.

## What It Stores

By default, Kubernetes resource data is stored under the `/registry/` prefix, grouped by type of resource. The prefix can be changed with the `--etcd-prefix` option of the API server.

```text
/registry
├── minions        (the nodes)
├── pods
├── replicasets
├── deployments
├── roles
└── services
```

> [!note] Minions
> "Minion" is the old name for a node. It is still used in the etcd keys.

## How It Is Deployed

| Setup | How etcd runs |
|---|---|
| **kubeadm** | As a Pod in the `kube-system` namespace |
| **Manual** | You download the binary and run it as a service |

In a manual installation, the most important option is `--advertise-client-urls`: the address that etcd gives to its clients, which the API server has to use. By default, it uses port 2379.

To list the keys on a kubeadm cluster, run `etcdctl` inside the etcd Pod:

```bash
kubectl exec -n kube-system etcd-<node-name> -- etcdctl \
  --endpoints=https://127.0.0.1:2379 \
  --cacert=<CA certificate> --cert=<certificate> --key=<private key> \
  get /registry --prefix --keys-only
```

[[04 - Backup and Restore]] shows how to find the paths of the certificates.

## High Availability

A highly available cluster has several etcd nodes. Each one has to know about the others, so the etcd configuration lists all of them in `--initial-cluster`:

```text
--initial-cluster controller-0=https://10.0.0.10:2380,controller-1=https://10.0.0.11:2380,controller-2=https://10.0.0.12:2380
```
