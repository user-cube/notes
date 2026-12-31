---
title: "02 - Commands and Arguments in Docker"
description: "The difference between CMD and ENTRYPOINT in an image."
tags:
  - kubernetes
  - cka
  - docker
---

> [!note] Not an exam topic
> It is here because it explains the `command` and `args` of a Pod, in the [[03 - Commands and Arguments in Kubernetes|next note]].

A container runs one process, and stops when that process ends. The image defines which process it is, with `CMD` and `ENTRYPOINT`.

## CMD

The default command. It is an array, with each part as a separate value:

```dockerfile
FROM ubuntu
CMD ["sleep", "5"]
```

`CMD ["sleep 5"]` is wrong: Docker would look for a program called `sleep 5`.

What we write after the image name **replaces** the whole `CMD`:

```bash
docker run ubuntu-sleeper sleep 10
```

## ENTRYPOINT

In that example we had to write `sleep` again, although the image only exists for that. With `ENTRYPOINT`, we only pass the time:

```dockerfile
FROM ubuntu
ENTRYPOINT ["sleep"]
```

```bash
docker run ubuntu-sleeper 10
```

What we write after the image name is **added** to the `ENTRYPOINT`. If we write nothing, `sleep` has no value and returns an error.

## Both Together

`CMD` gives the default arguments of the `ENTRYPOINT`:

```dockerfile
FROM ubuntu
ENTRYPOINT ["sleep"]
CMD ["5"]
```

| Command | What runs |
|---|---|
| `docker run ubuntu-sleeper` | `sleep 5` |
| `docker run ubuntu-sleeper 10` | `sleep 10` |
| `docker run --entrypoint sleep2.0 ubuntu-sleeper 10` | `sleep2.0 10` |
