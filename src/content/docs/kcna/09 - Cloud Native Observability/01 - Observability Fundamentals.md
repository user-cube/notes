---
title: 01 - Observability Fundamentals
description: "What observability is, and what metrics, logs and traces tell us about a system."
---

**Observability** is the ability to understand the state of a system from the data that it produces.

---

## Why It Matters

- Shows how the application works inside
- Makes it faster to find the cause of a problem
- Helps to find problems that we did not expect
- Gives the teams the same information to work with

The more an application is divided into services, the harder it is to follow a problem. See [[04 - Monoliths and Microservices]].

---

## Monitoring and Observability

| | Monitoring | Observability |
|---|---|---|
| **Question** | Is there a problem? | Why is there a problem? |
| **Works with** | Problems that we already know | Also problems that we did not predict |
| **Example** | An alert when the error rate goes up | Find out which service and which requests are failing |

Monitoring is part of observability.

---

## Three Types of Data

| Type | Answers | Example |
|---|---|---|
| **Metrics** | How much? How many? | 5% of the requests are failing |
| **Traces** | Where? | The time is spent in the payments service |
| **Logs** | What happened? | `connection refused: payments-db:5432` |

They are usually called the **three pillars** of observability, and work best together: a metric shows the problem, a trace shows where it is, and the logs explain it.

---

## Logs

A **log** is a record of an event. It has at least:

- A **timestamp**, with the time of the event
- A **message**, with what happened

```
2026-03-10T14:22:07Z ERROR payment failed order=1842 reason="card expired"
```

Logs are the most common type of data, but have some problems: there are many of them, and the messages of different processes are often mixed. Structured logs, for example in JSON, are easier to search.

> [!note]
> In Kubernetes, containers should write logs to the standard output. `kubectl logs` shows them, but they are lost when the pod is removed, so tools such as **Fluentd** or **Fluent Bit** send them to another system.

---

## Traces

A **trace** follows a request through all the services. Each operation is a **span**:

```
trace-id: 4bf92f35

gateway    |██████████████████████████████| 300 ms
orders        |██████████████████████████|  260 ms
payments          |████████████████████|    200 ms
```

Each span has:

- The ID of the trace
- Its own ID, and the ID of its **parent**
- The start time and the duration

Here, most of the time is spent in `payments`. **Jaeger** is a common tool to see traces.

---

## Metrics

A **metric** is a number that describes the state of the system, such as the CPU usage, the response time or the number of errors.

```
http_requests_total{method="GET", status="200"} 1027
```

| Part | In the example |
|---|---|
| **Name** | `http_requests_total` |
| **Value** | `1027` |
| **Dimensions** | `method="GET"`, `status="200"` |
| **Timestamp** | When the value was collected |

Metrics take little space, and are good for graphs, trends and alerts. See [[03 - Prometheus Basics]].

---

## OpenTelemetry

**OpenTelemetry** is a CNCF project that defines a common way to produce, collect and send metrics, logs and traces. We prepare the application once, and can send the data to different tools.

It does not store or show the data. For that we need other tools, such as Prometheus and Jaeger.

---

## Key Takeaways

- Observability helps us understand why something is happening
- Metrics show that there is a problem, traces show where, and logs show what happened
- A trace is made of spans, connected by the same trace ID
