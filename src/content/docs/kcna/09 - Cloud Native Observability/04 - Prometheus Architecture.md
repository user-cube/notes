---
title: 04 - Prometheus Architecture
description: "The parts of Prometheus, how it collects metrics, and why it uses a pull model."
---

```mermaid
flowchart LR

SD[Service discovery] -->|list of targets| R
J[Short-lived jobs] -->|push| PG[Pushgateway]

subgraph Prometheus server
  R[Retrieval] --> DB[(Time series<br/>database)] --> H[HTTP server]
end

R -->|scrape| E[Exporters]
R -->|scrape| A[Applications]
R -->|scrape| PG
H --> G[Grafana]
```

Prometheus also sends its alerts to **Alertmanager**.

---

## Prometheus Server

| Part | What it does |
|---|---|
| **Retrieval** | Collects the metrics from the targets |
| **Time series database (TSDB)** | Stores the metrics |
| **HTTP server** | Answers the queries, in PromQL |

---

## Other Components

| Component | What it does |
|---|---|
| **Exporters** | Show the metrics of systems that do not have them in the Prometheus format |
| **Pushgateway** | Receives metrics from short-lived jobs, and keeps them for Prometheus to collect |
| **Service discovery** | Finds the targets automatically |
| **Alertmanager** | Receives the alerts, groups them and sends them by email, Slack and others |
| **Grafana** | Shows the metrics in dashboards. It is a separate project |

> [!note]
> Prometheus **decides** when there is an alert, but does not send notifications. That is the job of Alertmanager.

---

## How the Metrics Are Collected

Each target shows its metrics at an HTTP address, by default `/metrics`. Prometheus visits it regularly.

### Exporters

Many systems do not have metrics in this format. An **exporter** is a small program that gets the metrics from the system and shows them at `/metrics`.

| Exporter | For |
|---|---|
| **Node exporter** | Linux servers |
| **Windows exporter** | Windows servers |
| **MySQL exporter** | MySQL databases |
| **Apache exporter** | Apache web servers |

They are not included in Prometheus: we install the ones we need. Some are maintained by the Prometheus project, and others by the community.

### Our Own Applications

We add a **client library** to the code. There are official ones for Go, Java, Node.js, Python, Ruby and Rust, and many others from the community.

---

## Pull and Push

In the **pull** model, the server collects the metrics from the targets. In the **push** model, the targets send them.

| | Pull (Prometheus) | Push |
|---|---|---|
| **Who starts** | The monitoring server | The target |
| **Needs a list of targets** | Yes | No |
| **Easy to see if a target is down** | Yes, the scrape fails | Harder: it may only have nothing to send |
| **Risk of too much load** | The server controls how often it collects | Many targets can send at the same time |
| **Best for** | Services that are always running | Events and short-lived jobs |

---

## Pushgateway

A short-lived job can finish before Prometheus collects its metrics. In this case, the job sends them to the **Pushgateway**, and Prometheus collects them from there.

> [!warning]
> The Pushgateway is only for these cases, usually jobs that do not belong to a specific machine. It keeps the last values until we delete them, even if the job never runs again.

---

## Key Takeaways

- The server collects, stores and answers queries
- Prometheus uses the pull model, and the Pushgateway is for short-lived jobs
- Exporters show the metrics of systems that do not have them in the right format
- Alertmanager sends the notifications
