---
title: 10 - Scheduler Profiles
description: "The phases a pod goes through in the scheduler, the plugins used in each one, and how profiles replace separate schedulers."
---

The scheduler handles each pod in phases. Each phase is done by **plugins**, which we can turn on, turn off or extend.

---

## Scheduling Phases

```mermaid
flowchart LR

Q[Scheduling queue] --> F[Filtering] --> S[Scoring] --> B[Binding]
```

| Phase | What happens | Example plugins |
|---|---|---|
| **Scheduling queue** | Pods wait in order of priority | `PrioritySort` |
| **Filtering** | Nodes that cannot run the pod are excluded | `NodeResourcesFit`, `NodeName`, `NodeUnschedulable`, `TaintToleration`, `NodeAffinity` |
| **Scoring** | The remaining nodes get a score, and the highest one is chosen | `NodeResourcesFit`, `ImageLocality`, `TaintToleration`, `NodeAffinity` |
| **Binding** | The pod is assigned to the node that was chosen | `DefaultBinder` |

A plugin can work in more than one phase. For example, `NodeResourcesFit` excludes nodes without enough free resources, and then gives a higher score, by default, to those that would have more left after receiving the pod.

| Plugin | What it does |
|---|---|
| `NodeName` | If the pod has `nodeName`, excludes the other nodes |
| `NodeUnschedulable` | Excludes nodes marked as unschedulable, for example with `kubectl cordon` |
| `ImageLocality` | Prefers nodes that already have the image. It does not exclude the others |

---

## Pod Priority

The order of the queue comes from the priority of each pod. First we create a **PriorityClass**:

```yaml
apiVersion: scheduling.k8s.io/v1
kind: PriorityClass
metadata:
  name: high-priority
value: 1000000
globalDefault: false
description: "For critical applications."
```

Then we use it in the pod:

```yaml
apiVersion: v1
kind: Pod
metadata:
  name: nginx
spec:
  priorityClassName: high-priority
  containers:
    - name: nginx
      image: nginx:1.27
```

The higher the value, the higher the priority. Pods without a class have priority 0, unless a PriorityClass has `globalDefault: true`.

> [!note]
> Priority does more than order the queue. If there is no room for a pod, the scheduler can remove pods with a lower priority to make space. This is called **preemption**. See [[05 - Pod Priority and Preemption]].

---

## Extension Points

Each phase has **extension points**, where plugins connect. The main ones are:

| Phase | Extension points |
|---|---|
| **Scheduling queue** | `queueSort` |
| **Filtering** | `preFilter`, `filter`, `postFilter` |
| **Scoring** | `preScore`, `score` |
| **After choosing the node** | `reserve`, `permit` |
| **Binding** | `preBind`, `bind`, `postBind` |

`reserve` and `permit` do not score nodes. They run when the node is already chosen:

- `reserve` lets plugins record that resources are going to be used, and undo it if something fails
- `permit` can approve, reject or delay the binding

We can also write our own plugins and connect them to these points.

---

## Profiles

Separate schedulers are separate programs that do not coordinate. They can choose the same node at the same time and count on the same free resources, which is a **race condition**.

Since version 1.18, a single scheduler can have several **profiles**. Each one has its own name and plugins, but they all run in the same program:

```yaml
apiVersion: kubescheduler.config.k8s.io/v1
kind: KubeSchedulerConfiguration
profiles:
  - schedulerName: default-scheduler
  - schedulerName: no-image-locality
    plugins:
      score:
        disabled:
          - name: ImageLocality
  - schedulerName: no-scoring
    plugins:
      preScore:
        disabled:
          - name: "*"
      score:
        disabled:
          - name: "*"
```

Pods choose a profile as they would choose a scheduler, with `spec.schedulerName`.

> [!note]
> All the profiles must use the same `queueSort` plugin, because they share a single queue.

---

## Key Takeaways

- The phases are queue, filtering, scoring and binding
- Filtering excludes nodes; scoring chooses among the ones that remain; binding only records the choice
- A higher PriorityClass value means a higher priority
- Profiles give different behaviours in one scheduler, and avoid race conditions between separate schedulers
