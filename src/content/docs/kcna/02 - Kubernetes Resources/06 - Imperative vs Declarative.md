---
title: 06 - Imperative vs Declarative
description: "The two ways to manage Kubernetes objects, the commands of each one, and when to use them."
---

There are two ways to manage objects in Kubernetes:

- **Imperative**: we give each step needed to reach the result
- **Declarative**: we describe the result, and the tool works out the steps

---

## Comparison

| | Imperative | Declarative |
|---|---|---|
| **We say** | What to do | What we want |
| **Main commands** | `run`, `create`, `expose`, `edit`, `scale`, `set image`, `replace`, `delete` | `apply` |
| **Record of the change** | Direct commands do not update our files | In the files, which we can keep in Git |
| **If the object already exists** | `create` fails | `apply` updates it, if the API allows the change |
| **Good for** | Quick tests, learning, exams | Anything we need to keep or repeat |

---

## Imperative

Create and change objects with commands:

```bash
kubectl run nginx --image=nginx:1.27
kubectl create deployment web --image=nginx:1.27 --replicas=3
kubectl scale deployment/web --replicas=5
kubectl set image deployment/web nginx=nginx:1.28
```

Using files with `create` and `replace` is still imperative, because we have to know if the object already exists:

```bash
kubectl create -f nginx.yaml
kubectl replace -f nginx.yaml
```

Running `create` twice fails:

```
Error from server (AlreadyExists): error when creating "nginx.yaml": pods "nginx" already exists
```

---

## Declarative

We change the file and always run the same command, whether or not the object exists:

```bash
kubectl apply -f nginx.yaml
```

| Output | Meaning |
|---|---|
| `pod/nginx created` | The object did not exist |
| `pod/nginx configured` | The object existed and was changed |
| `pod/nginx unchanged` | There was nothing to change |

> [!warning]
> Some fields cannot be changed after the object is created, such as the `command` of a container in a pod. In that case `apply` fails, and we have to delete the object and create it again. For applications, use a Deployment: it replaces the pods for us.

It also works with every file in a folder:

```bash
kubectl apply -f path/to/files/
```

> [!tip]
> Preview the changes before applying them:
>
> ```bash
> kubectl diff -f nginx.yaml
> ```

---

## Key Takeaways

- Direct commands are quick but do not update our files
- Declarative files can be versioned, reviewed and applied again
- Avoid mixing both on the same object: [[08 - How kubectl apply Works]] explains why
