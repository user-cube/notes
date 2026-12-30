---
title: 07 - Storage Classes
description: "The difference between static and dynamic provisioning, and how a StorageClass creates volumes automatically."
---

**Provisioning** is creating the storage. It can be done by hand or automatically.

| | Static | Dynamic |
|---|---|---|
| **Who creates the disk** | The administrator | The CSI driver |
| **Who creates the PersistentVolume** | The administrator | The provisioner, automatically |
| **When** | Before it is needed | When a claim asks for it |

---

## Static Provisioning

Example in Google Cloud. First we create the disk:

```bash
gcloud compute disks create pd-disk \
  --size=10GB --type=pd-balanced --zone=europe-west1-b
```

Then the PersistentVolume, which points to that disk:

```yaml
apiVersion: v1
kind: PersistentVolume
metadata:
  name: pv-gcp
spec:
  capacity:
    storage: 10Gi
  accessModes:
    - ReadWriteOnce
  storageClassName: manual
  csi:
    driver: pd.csi.storage.gke.io
    volumeHandle: projects/my-project/zones/europe-west1-b/disks/pd-disk
    fsType: ext4
  nodeAffinity:              # the disk only exists in this zone
    required:
      nodeSelectorTerms:
        - matchExpressions:
            - key: topology.gke.io/zone
              operator: In
              values:
                - europe-west1-b
```

Doing this for every volume takes a lot of work, and is easy to get wrong.

---

## Dynamic Provisioning

We create a **StorageClass** once:

```yaml
# storageclass.yaml
apiVersion: storage.k8s.io/v1
kind: StorageClass
metadata:
  name: balanced
provisioner: pd.csi.storage.gke.io
parameters:
  type: pd-balanced
reclaimPolicy: Delete
allowVolumeExpansion: true
volumeBindingMode: WaitForFirstConsumer
```

The claims only have to use its name:

```yaml
apiVersion: v1
kind: PersistentVolumeClaim
metadata:
  name: data
spec:
  accessModes:
    - ReadWriteOnce
  storageClassName: balanced
  resources:
    requests:
      storage: 10Gi
```

```mermaid
flowchart LR

PVC[Claim] -->|asks| SC[StorageClass] -->|uses| D[Provisioner<br/>CSI driver]
D -->|creates| S[Disk]
D -->|creates| PV[PersistentVolume]
PVC <-->|bound| PV
```

The PersistentVolume still exists, but we do not create it.

---

## Fields of a StorageClass

| Field | Meaning |
|---|---|
| `provisioner` | The driver that creates the volumes |
| `parameters` | Options of that driver, such as the type of disk |
| `reclaimPolicy` | What happens when the claim is deleted: `Delete` (default) or `Retain` |
| `allowVolumeExpansion` | Allows us to increase the size of the claims. Reducing is not possible |
| `volumeBindingMode` | When the claim is bound to a volume and, if needed, when the volume is created |

The `parameters` are different for each driver, so check its documentation.

### When Is the Claim Bound?

| `volumeBindingMode` | When |
|---|---|
| `Immediate` (default) | As soon as the claim is created |
| `WaitForFirstConsumer` | When a pod uses the claim |

> [!tip]
> If the disks only exist in one zone, use `WaitForFirstConsumer`. The disk is then created in the zone of the node chosen for the pod.

This mode is also useful for volumes that already exist, such as disks of a specific node (`local` volumes): the volume is only chosen when Kubernetes knows what the pod needs.

> [!warning]
> With `WaitForFirstConsumer`, do not choose the node with `nodeName`. This skips the scheduler, and the claim can stay `Pending`. Use a node selector or affinity instead. See [[01 - Manual Scheduling]].

---

## Several Classes

A cluster can have several classes, from the same driver or different ones:

```bash
kubectl get storageclass
```

```
NAME                 PROVISIONER             RECLAIMPOLICY   VOLUMEBINDINGMODE      ALLOWVOLUMEEXPANSION   AGE
balanced (default)   pd.csi.storage.gke.io   Delete          WaitForFirstConsumer   true                   10d
fast                 pd.csi.storage.gke.io   Retain          WaitForFirstConsumer   true                   10d
```

The default class is used by the claims that do not choose one. It has this annotation:

```yaml
metadata:
  annotations:
    storageclass.kubernetes.io/is-default-class: "true"
```

---

## Key Takeaways

- With static provisioning, someone creates the disks and the volumes
- With dynamic provisioning, a StorageClass creates them when a claim asks
- The default reclaim policy of a class is `Delete`, which also deletes the data
