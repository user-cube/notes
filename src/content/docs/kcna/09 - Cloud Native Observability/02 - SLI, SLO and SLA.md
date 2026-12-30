---
title: 02 - SLI, SLO and SLA
description: "The difference between indicators, objectives and agreements, and how to choose good ones."
---

How reliable should a service be? These three terms help to answer:

| Term | What it is | Example |
|---|---|---|
| **SLI** (Service Level **Indicator**) | What we measure | 99.95% of the requests worked |
| **SLO** (Service Level **Objective**) | The value we want | At least 99.9% of the requests work, in 30 days |
| **SLA** (Service Level **Agreement**) | What we promise to the client | If it is below 99.5%, the client gets money back |

---

## SLI

An SLI is a measurement of one aspect of the service. Common ones are:

- **Latency**: how long the requests take
- **Error rate**: how many requests fail
- **Availability**: how much of the time, or how many of the requests, the service works
- **Throughput**: how many requests it handles

A good SLI shows the **experience of the user**.

> [!warning]
> High CPU or memory usage is usually not a good SLI. The CPU can be at 90% while the users notice nothing. It is still useful to find the cause of a problem.

---

## SLO

An SLO is a target for an SLI, during a period of time:

- 99% of the requests take less than 100 ms, in 30 days
- 99.9% of the requests work, in 30 days

> [!tip]
> Avoid an average as the target. It can hide the fact that some users have a very slow service. A percentage of the requests is better.

### Do Not Aim for 100%

Each additional "nine" costs much more, and leaves less room for failures. If the SLO measures **time**, these are the approximate limits:

| Availability | Down time allowed in 30 days |
|---|---|
| 99% | 7 hours and 12 minutes |
| 99.9% | 43 minutes |
| 99.99% | 4 minutes |

The goal is not perfection, but a service that is good enough for the users. If they are happy with 99.9%, more than that may only add costs.

### Error Budget

The **error budget** is what is left between the SLO and 100%. With an SLO of 99.9%, it is 0.1%.

| The SLO measures | The budget is | Example with 99.9% |
|---|---|---|
| **Time** | Minutes of down time | 43 minutes in 30 days |
| **Requests** | Requests that can fail | 1,000 in each million |

> [!note]
> The two are not the same. With an SLO based on requests, a few minutes of failure at the busiest time of the day can use most of the budget.

The budget helps to decide what to do:

- **There is budget left**: we can take risks and publish new features
- **The budget is finished**: the priority is to make the service more stable

---

## SLA

An SLA is a **contract** with the client. If it is not met there are consequences, usually a refund or credits.

The SLO is usually stricter than the SLA. This way the team notices the problem before breaking the contract:

```
SLA 99.5%  <  SLO 99.9%  <  SLI 99.95% (current value)
```

---

## Key Takeaways

- The SLI is the measurement, the SLO is the target, and the SLA is the contract
- Choose indicators that show the experience of the user
- 100% is not a good target: it costs a lot, and leaves no room for changes
