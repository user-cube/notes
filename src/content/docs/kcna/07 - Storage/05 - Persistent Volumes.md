---
title: 05 - Persistent Volumes
description: "What a PersistentVolume is, its access modes, and what its states mean."
---

A **PersistentVolume (PV)** is a piece of storage that is available to the cluster. It does not belong to any pod, and continues to exist when the pods are removed.

---

## Who Does What

```mermaid
flowchart LR

A[Administrator] -->|creates| PV[PersistentVolume]
U[User] -->|creates| PVC[PersistentVolumeClaim]
PVC <-->|bound| PV
P[Pod] -->|uses| PVC
PV --> S[Storage system]
```

| Object | Purpose | Namespace? |
|---|---|---|
| **PersistentVolume** | The storage that exists | No, it belongs to the cluster |
| **PersistentVolumeClaim** | A request for storage | Yes |

The user does not need to know where the storage comes from.

---

## Create a PersistentVolume

```yaml
# pv.yaml
apiVersion: v1
kind: PersistentVolume
metadata:
  name: pv-1
spec:
  capacity:
    storage: 1Gi
  accessModes:
    - ReadWriteOnce
  persistentVolumeReclaimPolicy: Retain
  storageClassName: manual
  hostPath:                  # only for tests with one node
    path: /data/pv-1
```

```bash
kubectl create -f pv.yaml
kubectl get persistentvolume
```

```
NAME   CAPACITY   ACCESS MODES   RECLAIM POLICY   STATUS      CLAIM   STORAGECLASS   AGE
pv-1   1Gi        RWO            Retain           Available           manual         5s
```

In this example, `manual` is only a name that connects the volume to the claims that ask for the same one.

With a CSI driver, we use `csi` instead of `hostPath`. This example uses an Amazon EBS disk that already exists, and the driver `ebs.csi.aws.com` must be installed in the cluster:

```yaml
apiVersion: v1
kind: PersistentVolume
metadata:
  name: pv-ebs
spec:
  capacity:
    storage: 10Gi
  accessModes:
    - ReadWriteOnce
  storageClassName: manual
  csi:
    driver: ebs.csi.aws.com
    volumeHandle: vol-0abcd1234
    fsType: ext4
  nodeAffinity:              # the zone of the disk
    required:
      nodeSelectorTerms:
        - matchExpressions:
            - key: topology.kubernetes.io/zone
              operator: In
              values:
                - eu-west-1a
```

> [!warning]
> An EBS disk can only be attached to nodes in its own zone. Without `nodeAffinity`, the scheduler does not know this, and can choose a node in another zone, where the pod cannot start.

---

## Access Modes

| Mode | Short | Meaning |
|---|---|---|
| `ReadWriteOnce` | RWO | Read and write, by **one node** |
| `ReadOnlyMany` | ROX | Read only, by many nodes |
| `ReadWriteMany` | RWX | Read and write, by many nodes |
| `ReadWriteOncePod` | RWOP | Read and write, by **one pod** in the whole cluster |

> [!warning]
> `ReadWriteOnce` is about nodes, not pods: several pods on the same node can use the volume. For only one pod, use `ReadWriteOncePod`, which needs a CSI driver.

The storage system must support the mode. A cloud disk usually supports RWO, while a network file system such as NFS supports RWX.

> [!warning]
> `ReadOnlyMany` does **not** protect the data against writes. Access modes are used to match claims with volumes, and in some cases to limit where a volume can be attached. For read-only access, use `readOnly: true` in the `volumeMounts` of the container, and configure the permissions in the storage system.

---

## States

| State | Meaning |
|---|---|
| `Available` | Free, and can be used by a claim |
| `Bound` | Connected to a claim |
| `Released` | The claim was deleted, but the volume is not free yet |
| `Failed` | The automatic cleaning failed |

---

## Key Takeaways

- A PersistentVolume is storage of the cluster, independent of the pods
- `ReadWriteOnce` allows one node, and `ReadWriteMany` allows many
- Applications use it through a [[06 - Persistent Volume Claims|claim]]
