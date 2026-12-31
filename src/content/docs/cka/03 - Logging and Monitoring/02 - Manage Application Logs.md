---
title: "02 - Manage Application Logs"
description: "Read the logs of Pods, including Pods with several containers."
tags:
  - kubernetes
  - cka
  - logging
---

Kubernetes saves what each container writes to the standard output and standard error. To see it, use `kubectl logs`:

```bash
# Logs so far
kubectl logs <pod-name>

# Keep showing new ones as they arrive
kubectl logs -f <pod-name>
```

## Pods with Several Containers

Say which container you want, with `-c` or by putting its name after the Pod:

```bash
kubectl logs -f <pod-name> -c <container-name>
kubectl logs -f <pod-name> <container-name>
```

To see all the containers together:

```bash
kubectl logs <pod-name> --all-containers --prefix
```

`--prefix` shows which container each line came from.

> [!note] If you do not name the container
> Older versions of `kubectl` return an error. Recent versions show the logs of one of them, by default the first, and tell you which:
>
> ```text
> Defaulted container "web" out of: web, log-agent
> ```

## Other Useful Options

| Option | What it does |
|---|---|
| `--previous` | Logs of the previous instance of the container, if they still exist |
| `--tail=20` | Only the last 20 lines |
| `--since=1h` | Only the last hour |
| `-l app=web` | Logs of all the Pods with that label. Only the last 10 lines of each container, unless you set `--tail`. For all, `--tail=-1` |

> [!tip] Exam tip: Pod in `CrashLoopBackOff`
> The current container may not have written anything yet. Use `kubectl logs <pod-name> --previous` to see why the last one failed. It only goes back **one** restart, not to all of them.

> [!warning] Logs do not last
> They stay on the node, are rotated when they grow too large, and are lost when the Pod is deleted. To keep them, send them to a system outside the Pods, such as Loki or Elasticsearch.
