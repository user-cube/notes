---
title: "01 - Introduction to ETCD"
description: "What etcd is, how to install it, and the basic etcdctl commands."
tags:
  - kubernetes
  - cka
  - etcd
---

etcd is a distributed **key-value store**: it saves data as pairs of keys and values, instead of tables with rows and columns.

## Install It

1. Download the binary
2. Unpack it
3. Run it

By default, etcd listens for clients on port **2379**.

## Use It with etcdctl

`etcdctl` is the command-line client of etcd:

```bash
etcdctl put key1 value1
etcdctl get key1
```

## API Versions

The commands changed between versions 2 and 3 of the etcd API:

| Operation | v2 | v3 |
|---|---|---|
| Save a value | `set` | `put` |
| Read a value | `get` | `get` |
| Delete a value | `rm` | `del` |
| Transactions | Not available | `txn` |

> [!note] Which version am I using?
> `etcdctl version` shows it. Since etcd 3.4, version 3 is the default. Older material sets `ETCDCTL_API=3` before each command to choose it.
