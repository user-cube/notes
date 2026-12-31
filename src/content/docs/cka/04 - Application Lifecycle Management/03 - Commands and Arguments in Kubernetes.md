---
title: "03 - Commands and Arguments in Kubernetes"
description: "Replace the ENTRYPOINT and CMD of an image in a Pod."
tags:
  - kubernetes
  - cka
  - kubectl
---

A Pod can replace the `ENTRYPOINT` and the `CMD` of the image:

| Docker | Kubernetes | What it is |
|---|---|---|
| `ENTRYPOINT` | `command` | The program |
| `CMD` | `args` | The arguments |

> [!warning] The names are confusing
> `command` replaces `ENTRYPOINT`, **not** `CMD`.

With this image:

```dockerfile
FROM ubuntu
ENTRYPOINT ["sleep"]
CMD ["5"]
```

This Pod runs `sleep2.0 10` instead of `sleep 5`:

```yaml
apiVersion: v1
kind: Pod
metadata:
  name: ubuntu-sleeper-pod
spec:
  containers:
    - name: ubuntu-sleeper
      image: ubuntu-sleeper
      command: ["sleep2.0"]
      args: ["10"]
```

All the values have to be text. Write numbers in quotes.

> [!tip] Exam tip: from the command line
> ```bash
> # What comes after -- goes to args
> kubectl run sleeper --image=ubuntu-sleeper -- 10
>
> # With --command, it goes to command
> kubectl run sleeper --image=ubuntu-sleeper --command -- sleep2.0 10
> ```
