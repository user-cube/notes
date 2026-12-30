---
title: 07 - Prometheus Metrics
description: "The format of a metric, the four types, and how to use labels."
---

## Format

```
<metric name>{<label 1>="<value>", <label 2>="<value>"} <value>
```

```
node_cpu_seconds_total{cpu="0", mode="idle"} 258277.86
```

When Prometheus collects a metric, it also stores the time, as a **Unix timestamp**: the time since 1 January 1970.

---

## Time Series

A **time series** is a sequence of values with the same name **and** the same labels. These are three different series:

```
node_cpu_seconds_total{cpu="0", mode="idle"}
node_cpu_seconds_total{cpu="0", mode="user"}
node_cpu_seconds_total{cpu="1", mode="idle"}
```

---

## HELP and TYPE

Metrics usually come with two lines of information:

```
# HELP http_requests_total Total number of HTTP requests.
# TYPE http_requests_total counter
http_requests_total{path="/cart"} 1027
```

- `HELP` describes the metric
- `TYPE` shows its type

---

## Types

| Type | Question | Example |
|---|---|---|
| **Counter** | How many times did it happen? | Requests, errors |
| **Gauge** | What is the value now? | Memory, temperature, active requests |
| **Histogram** | How many values are in each range? | Response time, size of the answers |
| **Summary** | Below what value are X% of the observations? | Response time |

### Counter

It only goes up, and goes back to zero when the application restarts. The total is not very useful by itself, so we normally use `rate()`:

```
rate(http_requests_total[5m])
```

### Gauge

It can go up and down. We can use the value directly:

```
node_memory_MemAvailable_bytes
```

### Classic Histogram

It counts the values in ranges called **buckets**, which we choose:

```
http_request_duration_seconds_bucket{le="0.2"}   800
http_request_duration_seconds_bucket{le="0.5"}   950
http_request_duration_seconds_bucket{le="1"}     990
http_request_duration_seconds_bucket{le="+Inf"}  1000
http_request_duration_seconds_sum                214.7
http_request_duration_seconds_count              1000
```

`le` means "less than or equal to".

> [!warning]
> The buckets are **cumulative**: the one with `le="0.5"` includes the 800 requests of the one before. Between 0.2 and 0.5 seconds there were `950 - 800 = 150`.

To get the time below which 95% of the requests are:

```
histogram_quantile(0.95, sum by (le) (rate(http_request_duration_seconds_bucket[5m])))
```

> [!note]
> Prometheus also has **native histograms**, which choose the buckets automatically and do not use the `_bucket` series. The examples in this note are for classic histograms, which are still very common.

### Summary

The application calculates the percentages (**quantiles**) itself:

```
http_request_duration_seconds{quantile="0.5"}   0.12
http_request_duration_seconds{quantile="0.95"}  0.48
http_request_duration_seconds_sum               214.7
http_request_duration_seconds_count             1000
```

Half of the requests took up to 0.12 seconds, and 95% took up to 0.48.

### Histogram or Summary?

| | Classic histogram | Summary |
|---|---|---|
| **Who calculates the quantiles** | Prometheus, in the query | The application |
| **Can we choose other quantiles later?** | Yes | No |
| **Can we join several instances?** | Yes | No, not the quantiles |
| **Precision** | Depends on the buckets | Good, for the quantiles chosen |

For services with several instances, a histogram is usually the best choice.

---

## Names

| | Recommended characters | Pattern |
|---|---|---|
| **Metric** | Letters, numbers, `_` and `:` | `[a-zA-Z_:][a-zA-Z0-9_:]*` |
| **Label** | Letters, numbers and `_` | `[a-zA-Z_][a-zA-Z0-9_]*` |

- Neither can start with a number
- `:` is only for **recording rules**, which store the result of a query as a new metric
- The value of a label can have any character

> [!note]
> Since version 3.0, Prometheus accepts other characters in the names, but these patterns are still recommended.

By convention, the name ends with the unit, such as `_seconds` or `_bytes`, and counters end with `_total`.

---

## Labels

Imagine that we want to count the requests of an application. With one metric for each path, it is hard to calculate the total:

```
requests_cart_total    120
requests_orders_total  80
```

With one metric and a label, we can do both:

```
requests_total{path="/cart"}    120
requests_total{path="/orders"}  80
```

| Query | Result |
|---|---|
| `sum(requests_total)` | 200 |
| `requests_total{path="/cart"}` | 120 |

A metric can have several labels:

```
requests_total{path="/cart", method="GET"}   100
requests_total{path="/cart", method="POST"}  20
```

> [!warning]
> Each combination of labels is a new time series. Do not use labels with too many different values, such as the user ID or the email: Prometheus can run out of memory. This is called **high cardinality**.

### Internal Labels

The name of the metric is also a label, called `__name__`. These are the same:

```
requests_total
{__name__="requests_total"}
```

Labels that start with `__` are for internal use.

Prometheus also adds two labels to each metric that it collects:

| Label | Value |
|---|---|
| `job` | The `job_name` of the configuration |
| `instance` | The address of the target, such as `192.168.1.11:9100` |

---

## Key Takeaways

- A time series is a metric name and a group of labels
- Counters only go up, and gauges go up and down
- Histograms and summaries show how values are distributed
- Labels divide a metric, but should not have too many different values
