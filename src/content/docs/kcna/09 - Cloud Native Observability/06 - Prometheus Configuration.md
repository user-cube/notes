---
title: 06 - Prometheus Configuration
description: "How to add targets to Prometheus, check the file, and apply the changes."
---

The configuration is in a file called `prometheus.yml`. On Linux servers it is usually in `/etc/prometheus/`.

---

## Example

```yaml
# prometheus.yml
global:
  scrape_interval: 15s
  scrape_timeout: 10s

scrape_configs:
  - job_name: prometheus
    static_configs:
      - targets: ["localhost:9090"]

  - job_name: nodes
    scrape_interval: 30s
    scrape_timeout: 5s
    scheme: http
    metrics_path: /metrics
    static_configs:
      - targets:
          - "192.168.1.11:9100"
          - "192.168.1.12:9100"
```

The values in `global` are used by all the jobs, unless a job has its own.

| Field | Meaning | Default |
|---|---|---|
| `job_name` | Name of the group of targets | Required |
| `scrape_interval` | Time between scrapes | `1m` |
| `scrape_timeout` | Maximum time for each scrape. It cannot be longer than the interval | `10s` |
| `scheme` | `http` or `https` | `http` |
| `metrics_path` | Path of the metrics | `/metrics` |
| `targets` | Addresses to scrape | |

---

## Check and Apply

First we check the file:

```bash
promtool check config /etc/prometheus/prometheus.yml
```

```
Checking /etc/prometheus/prometheus.yml
 SUCCESS: /etc/prometheus/prometheus.yml is valid prometheus config file syntax
```

Then we restart Prometheus:

```bash
sudo systemctl restart prometheus
```

> [!tip]
> A restart is not required: Prometheus can read the file again while it is running. If the new file has errors, it keeps the old configuration.
>
> ```bash
> sudo kill -HUP $(pidof prometheus)
> ```
>
> With the option `--web.enable-lifecycle`, we can also use `curl -X POST http://localhost:9090/-/reload`.

---

## Check the Targets

In the browser, at `http://localhost:9090/targets`, or with this query:

```
up{job="nodes"}
```

```
up{instance="192.168.1.11:9100", job="nodes"}  1
up{instance="192.168.1.12:9100", job="nodes"}  0
```

`1` means that the scrape worked. Here, the second server has a problem.

---

## Alerts

Alert rules are in separate files. We add them to `prometheus.yml`:

```yaml
# part of prometheus.yml
rule_files:
  - "rules/*.yml"

alerting:
  alertmanagers:
    - static_configs:
        - targets: ["localhost:9093"]
```

```yaml
# rules/nodes.yml
groups:
  - name: nodes
    rules:
      - alert: InstanceDown
        expr: up == 0
        for: 5m
        labels:
          severity: critical
        annotations:
          summary: "{{ $labels.instance }} is down"
```

With `for: 5m`, the alert is only sent if the problem continues for 5 minutes.

---

## Key Takeaways

- Targets are defined in jobs, in `prometheus.yml`
- After a change, check the file and restart or reload Prometheus
- `up` shows which targets are answering
