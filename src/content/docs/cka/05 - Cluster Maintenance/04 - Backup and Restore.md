---
title: "04 - Backup and Restore"
description: "Back up the resources and etcd, and restore a snapshot."
tags:
  - kubernetes
  - cka
  - maintenance
  - etcd
---

## What to Back Up

| What | How |
|---|---|
| **The definition files** | Keep them in a Git repository |
| **The resources in the cluster** | Export them from the API |
| **etcd** | Take a snapshot. It has the state of all the objects in the cluster |
| **The files of the control plane node** | Copy `/etc/kubernetes`, which has the certificates, their private keys and the manifests |
| **The encryption keys**, if Secrets are encrypted in etcd | Copy the encryption configuration and its keys, or keep access to the KMS |

Backing up the data in persistent volumes is a separate matter.

> [!warning] The snapshot is not enough if the node is lost
> It does not include the local files. Without the encryption keys, the encrypted Secrets cannot be read, even after a restore.
>
> Keep these files in a protected place, **separate from the snapshot**: whoever has both can read everything. The restore below assumes that the files are still on the node.

## Export the Resources

```bash
kubectl get all -A -o yaml > all-deploy-services.yaml
```

> [!warning] `all` is not everything
> It includes Pods, Services and Deployments, among others. It does **not** include ConfigMaps, Secrets, Ingresses, roles or custom resources.

Tools such as **Velero** do this automatically and more completely.

## Back Up etcd

Take a snapshot. It is consistent, and is done while etcd is running:

```bash
etcdctl \
  --endpoints=https://127.0.0.1:2379 \
  --cacert=<CA certificate> \
  --cert=<certificate> \
  --key=<private key> \
  snapshot save /backup/etcd-snapshot.db
```

| Option | What it is |
|---|---|
| `--endpoints` | Address of etcd |
| `--cacert` | Certificate of the CA |
| `--cert` | Client certificate |
| `--key` | Private key of that certificate |

> [!tip] Exam tip: find the certificates
> Do not memorise the paths. They are in the options of etcd:
>
> ```bash
> grep file /etc/kubernetes/manifests/etcd.yaml
> ```
>
> | In the manifest | In `etcdctl` |
> |---|---|
> | `--trusted-ca-file` | `--cacert` |
> | `--cert-file` | `--cert` |
> | `--key-file` | `--key` |

> [!warning] Copying the data folder is not the same
> Files copied while etcd is writing to them may not be consistent. Only copy the folder with etcd **stopped**.

Check the snapshot:

```bash
etcdutl snapshot status /backup/etcd-snapshot.db --write-out=table
```

## Restore etcd

> [!important] This is for a single control plane node
> These steps are for a kubeadm cluster with **one** etcd member, running on the control plane node. For more members, see **High Availability** below.

No API server can be running during the restore. The order is: stop the API server, restore, start etcd, start the API server.

**1. Stop the control plane.** Move the manifests out of the folder, and the kubelet stops the Pods:

```bash
sudo mkdir -p /etc/kubernetes/stopped
cd /etc/kubernetes/manifests
sudo mv kube-apiserver.yaml kube-controller-manager.yaml kube-scheduler.yaml etcd.yaml /etc/kubernetes/stopped/
```

Wait until they no longer show in `sudo crictl ps`. The applications keep running, but `kubectl` does not work.

**2. Restore to a new folder**:

```bash
sudo etcdutl snapshot restore /backup/etcd-snapshot.db \
  --data-dir /var/lib/etcd-from-backup \
  --bump-revision 1000000000 \
  --mark-compacted
```

| Option | Why |
|---|---|
| `--data-dir` | The new folder. It is created by the command |
| `--bump-revision` | Every change in etcd has a number, the revision. The snapshot goes back to an older one, so this moves it forward and it never decreases |
| `--mark-compacted` | Makes the components read everything again, instead of trusting what they have in memory |

**3. Make etcd use the new folder.** In `/etc/kubernetes/stopped/etcd.yaml`, change the path of the `etcd-data` volume:

```yaml
volumes:
  - name: etcd-data
    hostPath:
      path: /var/lib/etcd-from-backup
      type: DirectoryOrCreate
```

Only change `hostPath`. The path inside the container stays the same, so `--data-dir` does not change.

**4. Start etcd**, and wait until it shows in `sudo crictl ps`:

```bash
sudo mv /etc/kubernetes/stopped/etcd.yaml /etc/kubernetes/manifests/
```

A container that is running may still have problems. Before going on, check that etcd answers, with the same certificates as in the backup:

```bash
sudo etcdctl \
  --endpoints=https://127.0.0.1:2379 \
  --cacert=<CA certificate> \
  --cert=<certificate> \
  --key=<private key> \
  endpoint health
```

It has to say `is healthy`.

**5. Start the rest**, and restart the kubelet so that it does not keep old data:

```bash
cd /etc/kubernetes/stopped
sudo mv kube-apiserver.yaml kube-controller-manager.yaml kube-scheduler.yaml /etc/kubernetes/manifests/
sudo systemctl restart kubelet
```

**6. Check** with `kubectl get nodes` and `kubectl get pods -A`.

> [!note] Before the next upgrade
> Also change `etcd.local.dataDir` in the `kubeadm-config` ConfigMap, in `kube-system`. Otherwise, the next `kubeadm upgrade` goes back to the old folder.

> [!tip] Exam tip
> Follow what the question asks. It is normally only the snapshot and the folder to restore to, so `--data-dir` is enough. If etcd runs as a service, change `--data-dir` in the service file, make the `etcd` user the owner of the new folder, and run `systemctl daemon-reload` and `systemctl restart etcd`.

### High Availability

A restore creates a **new etcd cluster**: the members lose their old identity. With several members:

1. Stop **all** the API servers and all the etcd members
2. Restore the **same snapshot** on each member, with its own name and address
3. Start all the etcd members, and then all the API servers

For the first of three members:

```bash
sudo etcdutl snapshot restore /backup/etcd-snapshot.db \
  --data-dir /var/lib/etcd-from-backup \
  --bump-revision 1000000000 --mark-compacted \
  --name cp1 \
  --initial-cluster cp1=https://10.0.0.1:2380,cp2=https://10.0.0.2:2380,cp3=https://10.0.0.3:2380 \
  --initial-cluster-token etcd-restored \
  --initial-advertise-peer-urls https://10.0.0.1:2380
```

`--initial-cluster` and the token are the same on all of them. `--name` and `--initial-advertise-peer-urls` are different on each one, and have to match the options of that member in its manifest.

## etcdctl or etcdutl?

| Tool | How it works | Use it to |
|---|---|---|
| `etcdctl` | Talks to etcd over the network | Take the snapshot |
| `etcdutl` | Works directly on the files | Check and restore it |

Older material uses `etcdctl` for everything. Checking and restoring with it is deprecated since etcd 3.5, and was planned to be removed in 3.6.
