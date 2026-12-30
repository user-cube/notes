---
title: 04 - Volumes
description: "How to add a volume to a pod, the most common types, and why hostPath should be avoided."
---

The files that a container writes are lost when it is replaced. A **volume** keeps them outside the container. It can also share files between the containers of a pod.

---

## Define a Volume

There are two parts:

1. `spec.volumes`: which volumes the pod has, and where the data is
2. `spec.containers[].volumeMounts`: where each container sees them

```yaml
apiVersion: v1
kind: Pod
metadata:
  name: random-number
spec:
  restartPolicy: Never
  containers:
    - name: generator
      image: busybox:1.36
      command: ["sh", "-c", "echo $RANDOM >> /opt/number.txt"]
      volumeMounts:
        - name: my-volume        # same name as below
          mountPath: /opt
  volumes:
    - name: my-volume
      hostPath:
        path: /data
        type: DirectoryOrCreate
```

The container writes to `/opt/number.txt`, and the file is stored in `/data/number.txt` on the node.

---

## Common Types

| Type | Where the data is | How long it lasts |
|---|---|---|
| `emptyDir` | On the node, in a new empty folder | Until the pod is removed |
| `hostPath` | In a folder of the node | Stays on that node |
| `configMap`, `secret` | In the Kubernetes API | Has its own life. Used to give configuration to the pod |
| `nfs` | On a network server | Stays on the server |
| `persistentVolumeClaim` | Depends on the storage chosen | Independent of the pod |

> [!tip]
> An `emptyDir` survives when a container restarts, because the pod is still the same.

---

## Problems with `hostPath`

> [!warning]
> Do not use `hostPath` for the data of normal applications.

- The data is only on **one node**. If the pod moves to another one, it does not find it
- It gives the pod access to files of the node, which is a security risk

It is used by some system pods that need files of the node, such as log collectors.

---

## Cloud Storage

Older examples put the disk directly in the pod:

```yaml
# old format
volumes:
  - name: my-volume
    awsElasticBlockStore:
      volumeID: vol-0abcd1234
      fsType: ext4
```

This type is deprecated: the code was removed from Kubernetes, and the work is now done by the CSI driver of the provider.

There is another problem: whoever writes the pod has to know the details of the disk. The solution is to separate the two things, with a [[05 - Persistent Volumes|PersistentVolume]] and a [[06 - Persistent Volume Claims|claim]].

---

## Key Takeaways

- `volumes` defines the storage, and `volumeMounts` where the container sees it
- `emptyDir` is temporary, and `hostPath` only exists on one node
- For data that must be kept, use a PersistentVolumeClaim
