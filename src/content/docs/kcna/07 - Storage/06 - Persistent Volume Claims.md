---
title: 06 - Persistent Volume Claims
description: "How to ask for storage, how a claim finds a volume, and what happens to the data when the claim is deleted."
---

A **PersistentVolumeClaim (PVC)** is a request for storage. Kubernetes looks for a [[05 - Persistent Volumes|PersistentVolume]] that matches it and connects the two. This is called **binding**.

---

## Create a Claim

```yaml
# pvc.yaml
apiVersion: v1
kind: PersistentVolumeClaim
metadata:
  name: my-claim
spec:
  accessModes:
    - ReadWriteOnce
  storageClassName: manual
  resources:
    requests:
      storage: 500Mi
```

```bash
kubectl create -f pvc.yaml
kubectl get persistentvolumeclaim
```

```
NAME       STATUS   VOLUME   CAPACITY   ACCESS MODES   STORAGECLASS   AGE
my-claim   Bound    pv-1     1Gi        RWO            manual         5s
```

We asked for 500Mi and got a volume of 1Gi, because it was the one available.

---

## How a Volume Is Chosen

The volume must match all of these:

- **Size**: equal to or bigger than the request, never smaller
- **Access modes**: it must support the ones requested
- **Storage class**: the same name
- **Labels**: only if the claim has a `selector`

A claim is connected to only one volume, and a volume to only one claim. If the volume is bigger, other claims cannot use the rest.

---

## If the Claim Stays `Pending`

```bash
kubectl describe pvc my-claim
```

| Cause | Solution |
|---|---|
| No volume matches | Create one, or change the claim |
| We expect the volume to be created automatically, but the storage class does not exist | Create the class, or correct the name |
| The class waits for a pod (`WaitForFirstConsumer`) | Normal: create the pod that uses the claim |

> [!note]
> In our example there is no StorageClass called `manual`, and it works. When the volume already exists, the name only has to be the same in the volume and in the claim.

> [!note]
> If the claim has no `storageClassName`, it uses the default class of the cluster, if there is one. To use only existing volumes without a class, write `storageClassName: ""`.

---

## Use the Claim in a Pod

```yaml
apiVersion: v1
kind: Pod
metadata:
  name: web
spec:
  containers:
    - name: web
      image: nginx:1.27
      volumeMounts:
        - name: data
          mountPath: /usr/share/nginx/html
  volumes:
    - name: data
      persistentVolumeClaim:
        claimName: my-claim
```

The pod and the claim must be in the same namespace.

---

## Delete a Claim

```bash
kubectl delete pvc my-claim
```

> [!note]
> If a pod is still using the claim, it stays in `Terminating` until that pod is removed. This protects the data.

What happens to the volume depends on its **reclaim policy**, in the field `persistentVolumeReclaimPolicy` of the PersistentVolume:

| Policy | What happens |
|---|---|
| `Retain` | The volume and the data are kept. The volume becomes `Released` |
| `Delete` | The PersistentVolume **and the disk** in the storage system are deleted |
| `Recycle` | Deprecated. It deleted the files and made the volume available again |

- Volumes created **by hand** use `Retain` by default
- Volumes created **automatically** use the policy of their class, which is `Delete` by default

> [!warning]
> With `Delete`, deleting the claim also deletes the data. For important data, use `Retain`.

With `Retain`, a new claim cannot use the volume right away. An administrator has to decide what to do with the data first.

> [!note]
> `Recycle` used a pod that ran a simple `rm -rf` on the volume. This did not guarantee that the data could not be recovered. The replacement is to create volumes automatically, with a [[07 - Storage Classes|storage class]].

---

## Key Takeaways

- A claim asks for storage, and is bound to only one volume
- The volume can be bigger than the request, but never smaller
- The reclaim policy belongs to the volume, and decides what happens to the data
