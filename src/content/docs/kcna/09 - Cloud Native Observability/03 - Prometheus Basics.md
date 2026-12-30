---
title: 03 - Prometheus Basics
description: "What Prometheus does, what it can monitor, and what it is not made for."
---

**Prometheus** is an open source monitoring tool, and a graduated project of the CNCF. It was the second project to join, after Kubernetes.

---

## What It Does

- Collects metrics from applications through HTTP, which is called **scraping**
- Stores them in a **time series database**
- Lets us query them with its own language, **PromQL**
- Creates **alerts** when a condition is met

---

## What We Can Monitor

- CPU and memory
- Disk space
- Whether a service is running
- Metrics of our own applications, such as the number of orders

---

## What It Is Not Made For

Prometheus works with **numbers over time**. For other data there are other tools:

| Data | Examples of tools |
|---|---|
| Metrics | **Prometheus** |
| Logs | Loki, Elasticsearch |
| Traces | Jaeger, Tempo |

> [!warning]
> Prometheus is not a good choice when each value must be exact, such as the billing of clients. A scrape can fail, and some data is lost.

---

## PromQL

Some examples of queries:

| Query | Result |
|---|---|
| `up` | `1` for each target that answers, and `0` for the others |
| `http_requests_total{status="500"}` | The counters of requests with error 500, one for each combination of labels |
| `sum(increase(http_requests_total{status="500"}[5m]))` | Approximate number of requests with error 500 in the last 5 minutes, all together |
| `rate(http_requests_total[5m])` | Requests per second, on average, in the last 5 minutes, for each combination of labels |
| `sum by (path) (rate(http_requests_total[5m]))` | The same, added up for each path |

---

## Key Takeaways

- Prometheus collects, stores and queries metrics
- It is not made for logs or traces
- Its query language is PromQL
