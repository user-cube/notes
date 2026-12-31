---
title: "12 - Kubectl Explain"
description: "Look up resources and their fields without leaving the terminal."
tags:
  - kubernetes
  - cka
  - kubectl
---

`kubectl explain` shows the documentation of any resource in the terminal. In the exam, it is a quick way to check the name of a field.

| Command | What it shows |
|---|---|
| `kubectl api-resources` | All the resource types, with their short names and API versions |
| `kubectl explain pod` | The description of a resource and its main fields |
| `kubectl explain pod.spec` | The fields inside one property |
| `kubectl explain pod --recursive` | All the fields, at every level |

To find a field when you do not know where it is:

```bash
kubectl explain pod --recursive | grep -i toleration
```
