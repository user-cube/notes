---
title: 07 - Kubernetes SIGs
description: "How the Kubernetes community is organized: Steering Committee, Special Interest Groups and working groups."
---

Kubernetes does not belong to one company. It is a project of the CNCF, and its community is divided into groups with clear responsibilities.

---

## Main Groups

| Group | Purpose | Duration |
|---|---|---|
| **Steering Committee** | Governs the project | Permanent |
| **Special Interest Group (SIG)** | Is responsible for one area of the project | Permanent |
| **Working Group (WG)** | Discusses a problem that affects several SIGs | Temporary |

---

## Steering Committee

A small group, **elected** by the contributors. It:

- Defines the rules and values of the project
- Creates and closes SIGs, working groups and other committees
- Helps to solve conflicts that the groups cannot solve
- Manages resources, together with the CNCF

> [!note]
> It does not usually make the technical decisions. Those belong to the SIGs, and **SIG Architecture** looks after the general design of Kubernetes.

There are other committees, such as the **Security Response Committee**, which handles vulnerabilities in private before they are published.

---

## Special Interest Groups

All the code and documentation of Kubernetes belongs to a SIG. This makes it clear who decides, and avoids different teams doing the same work.

| SIG | Area |
|---|---|
| **SIG Network** | Services, DNS, network policies, Gateway API |
| **SIG Storage** | Volumes and CSI |
| **SIG Node** | kubelet and container runtimes |
| **SIG Scheduling** | Scheduler |
| **SIG Autoscaling** | HPA, VPA and Cluster Autoscaler |
| **SIG Security** | Security across the project |
| **SIG Docs** | Documentation |
| **SIG Release** | New versions |

Their main tasks are:

- Develop, test and review code
- Write documentation
- Discuss and approve [[06 - Kubernetes Enhancement Proposals|KEPs]]
- Help new contributors

A SIG can have **subprojects**, with their own repositories.

---

## Working Groups

Some problems need people from several areas. A working group brings them together, and ends when the work is done. It does not own code: the results are given to the SIGs.

---

## How to Take Part

SIGs work in public, and anyone can join:

- **Meetings**: open, announced in the community calendar, and usually recorded
- **Slack**: channels such as `#sig-network`
- **GitHub**: the list of groups is in [kubernetes/community](https://github.com/kubernetes/community)

---

## Key Takeaways

- The Steering Committee governs the project, but does not usually make technical decisions
- Each SIG is responsible for one area, including its code
- Working groups are temporary, and join several SIGs
- The meetings are open to everyone
