---
title: "11 - Scheduler Profiles"
description: "The phases of scheduling, the plugins in each one, and how to have several profiles."
tags:
  - kubernetes
  - cka
  - scheduling
---

## The Four Phases

```mermaid
flowchart LR
    A["Scheduling queue"] --> B["Filtering"] --> C["Scoring"] --> D["Binding"]
```

| Phase | What happens |
|---|---|
| **Scheduling queue** | Pods wait here, sorted by priority. See [[12 - Priority Classes]] |
| **Filtering** | Nodes that cannot run the Pod are removed |
| **Scoring** | The remaining nodes get a score, for example by how much space is left after placing the Pod. The highest wins |
| **Binding** | The Pod is bound to the chosen node |

## Plugins

Each phase is done by plugins:

| Phase | Plugin | What it does |
|---|---|---|
| Queue | `PrioritySort` | Sorts by priority |
| Filtering | `NodeResourcesFit` | Checks that the node has enough resources |
| Filtering | `NodeName` | Checks if the Pod has `nodeName` set |
| Filtering | `NodeUnschedulable` | Removes nodes marked as unschedulable, for example with `kubectl cordon` |
| Scoring | `NodeResourcesFit` | Scores by the resources on the node |
| Scoring | `ImageLocality` | Prefers nodes that already have the image |
| Binding | `DefaultBinder` | Binds the Pod to the node |

Some plugins work in several phases, such as `TaintToleration` and `NodeAffinity`.

## Extension Points

Each phase has **extension points**, where we can add our own plugins:

| Phase | Extension points |
|---|---|
| Queue | `queueSort` |
| Filtering | `preFilter`, `filter`, `postFilter` |
| Scoring | `preScore`, `score` |
| Node chosen | `reserve`, `permit` |
| Binding | `preBind`, `bind`, `postBind` |

`reserve` does not give scores. It runs after the node is chosen, so that plugins can note that its resources are taken. `permit` can then approve, delay or refuse the binding.

## Several Profiles in One Scheduler

With several schedulers, each one is a separate process that does not know what the others are deciding. Two of them can pick the same node at the same time, a **race condition**.

Since version 1.18, one scheduler can have several **profiles**. Each one works as a different scheduler, but all run in the same process:

```yaml
apiVersion: kubescheduler.config.k8s.io/v1
kind: KubeSchedulerConfiguration
profiles:
  - schedulerName: my-scheduler-2
    plugins:
      score:
        disabled:
          - name: TaintToleration
        enabled:
          - name: MyCustomPluginA
          - name: MyCustomPluginB
  - schedulerName: my-scheduler-3
    plugins:
      preScore:
        disabled:
          - name: "*"
      score:
        disabled:
          - name: "*"
  - schedulerName: my-scheduler-4
```

- `disabled` and `enabled` choose the plugins of each extension point
- `"*"` means all of them
- Custom plugins have to be compiled into the scheduler
