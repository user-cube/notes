---
title: 10 - Cost Management
description: "How to control cloud costs: types of instances, right size, autoscaling and tools."
---

In the cloud we pay for what we ask for, and it is easy to ask for too much. **Cloud cost management** is planning, following and controlling these costs.

The first step is to **measure**: we cannot reduce what we do not see.

> [!note]
> **FinOps** is the practice of sharing this responsibility between the engineering, finance and business teams.

---

## Types of Instances

| Type | Cost | Advantage | Limit | Good for |
|---|---|---|---|---|
| **On-demand** | Highest | Flexible: create and delete at any time | Price | Load that is hard to predict |
| **Reserved** | Lower | Discount for a commitment, usually 1 or 3 years | We pay even if we do not use it | Load that is always there |
| **Spot** | Lowest | Very big discount | The provider can take it back at any time | Work that can be interrupted |

> [!warning]
> The warning before a spot instance is removed is short, for example 2 minutes in AWS, and is not guaranteed. Use them only for applications that can lose an instance.

It is common to combine the three.

---

## The Right Size

| | Result |
|---|---|
| **Over-provisioning** | We pay for resources that we do not use |
| **Under-provisioning** | The application is slow or fails |

In Kubernetes, the cost depends a lot on the `requests`: they reserve space on the nodes, even if the pod does not use it. The [[03 - Vertical Pod Autoscaler]], in `Off` mode, helps to choose better values.

---

## Autoscaling

[[01 - Autoscaling]] adjusts the resources to the demand. To reduce costs, it needs:

- Good **minimum and maximum** values. A high minimum wastes money, and without a maximum the cost can grow too much
- The right **metric**, one that really follows the load
- Fewer **nodes** when there are fewer pods. Reducing only the pods does not reduce the bill

---

## Turn Off What Is Not Needed

- Schedule test environments to stop at night and at weekends
- Remove what was forgotten: disks with no machine, old snapshots, unused load balancers and IP addresses

---

## Know Who Spends What

- Use **labels** and tags for the team, application and environment
- Set **budgets and alerts** in the cloud provider
- Use **ResourceQuotas** to limit each namespace. See [[10 - Resource Quotas]]

---

## Tools

| Tool | Notes |
|---|---|
| Tools of the providers | AWS Cost Explorer, Google Cloud Billing, Microsoft Cost Management |
| **OpenCost** | Open source, a CNCF project. Shows the costs of Kubernetes |
| **Kubecost** | Based on OpenCost, with more features |
| Others | Cloudability, CloudZero, Densify, Harness |

The bill of the provider shows machines and disks, but not which application used them. Tools such as OpenCost divide the cost by namespace, Deployment or pod.

---

## Key Takeaways

- On-demand is flexible, reserved is for constant load, and spot is for work that can be interrupted
- Requests that are too high waste money
- Measure first, and know which team or application spends what
