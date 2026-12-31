---
title: Certified Kubernetes Administrator (CKA) Notes
shortTitle: CKA
description: "Study notes for the Certified Kubernetes Administrator (CKA) exam."
logo: kubernetes
shelf: Kubernetes
order: 2
wip: true
cover: "#52407d"
icon: seti:kubernetes
---

> [!abstract] Certified Kubernetes Administrator (CKA)
> Personal study notes for the CKA exam.

> [!warning] Draft: work in progress
> I am still studying for this exam. These are not final notes: they are incomplete and may change.

---

## Exam at a Glance

> [!info] Exam Details
> | | |
> |---|---|
> | **Duration** | 2 hours |
> | **Format** | Online, proctored, hands-on tasks on the command line |
> | **Passing score** | 66% |
> | **Cost** | $445, one retake included |
> | **Valid for** | 2 years |
> | **Level** | Intermediate, no prerequisites |
>
> 🔗 [Exam Overview](https://training.linuxfoundation.org/certification/certified-kubernetes-administrator-cka/) · [Curriculum](https://github.com/cncf/curriculum/tree/master/cka) · [Practice Exams](https://seatrials.ruicoelho.dev/cka)

### Exam Domains

| Domain | Weight |
|---|:---:|
| Troubleshooting | 30% |
| Cluster Architecture, Installation & Configuration | 25% |
| Services & Networking | 20% |
| Workloads & Scheduling | 15% |
| Storage | 10% |

---

## Notes Structure

| Section | Topics |
|---|---|
| [[01 - Core Concepts]] | etcd, control plane, node components, Services, imperative `kubectl` commands |
| [[02 - Scheduling]] | Labels, taints, affinity, requests and limits, DaemonSets, static Pods, schedulers, priority, admission controllers |
| [[03 - Logging and Monitoring]] | Metrics Server, `kubectl top`, application logs |
| [[04 - Application Lifecycle Management]] | Rollouts, commands and arguments, ConfigMaps, Secrets, multi-container Pods, autoscaling |
| [[05 - Cluster Maintenance]] | Node maintenance, releases, cluster upgrades, etcd backup and restore |
| [[06 - Security]] | Authentication, certificates, kubeconfig, RBAC, service accounts, security contexts, network policies |

> [!note] What is missing
> Storage, networking, cluster installation, Helm and Kustomize, and troubleshooting are not here yet.
