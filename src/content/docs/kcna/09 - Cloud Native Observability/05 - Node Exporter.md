---
title: 05 - Node Exporter
description: "How to install the node exporter on a Linux server, and check the metrics that it shows."
---

The **node exporter** shows metrics of a Linux server: CPU, memory, disk and network.

---

## Install

Download the program. Check the [releases page](https://github.com/prometheus/node_exporter/releases) for the current version:

```bash
VERSION=1.13.1
curl -LO https://github.com/prometheus/node_exporter/releases/download/v${VERSION}/node_exporter-${VERSION}.linux-amd64.tar.gz
```

Extract the file and run it:

```bash
tar xvf node_exporter-${VERSION}.linux-amd64.tar.gz
cd node_exporter-${VERSION}.linux-amd64
./node_exporter
```

---

## Check

It uses port **9100**. In another terminal:

```bash
curl http://localhost:9100/metrics
```

```
# HELP node_cpu_seconds_total Seconds the CPUs spent in each mode.
# TYPE node_cpu_seconds_total counter
node_cpu_seconds_total{cpu="0",mode="idle"} 258277.86
node_cpu_seconds_total{cpu="0",mode="user"} 4312.5
# HELP node_memory_MemAvailable_bytes Memory information field MemAvailable_bytes.
# TYPE node_memory_MemAvailable_bytes gauge
node_memory_MemAvailable_bytes 6.12432896e+09
```

> [!warning]
> By default, anyone who can reach this port can read the metrics. Limit the access with a firewall, or configure TLS and authentication.

---

## Run as a Service

If we start it by hand, it stops when we close the terminal. On a server, we use **systemd**:

```ini
# /etc/systemd/system/node_exporter.service
[Unit]
Description=Node Exporter
After=network-online.target

[Service]
User=node_exporter
ExecStart=/usr/local/bin/node_exporter
Restart=on-failure

[Install]
WantedBy=multi-user.target
```

This file expects the program in `/usr/local/bin`, and a user called `node_exporter`:

```bash
sudo cp node_exporter /usr/local/bin/
sudo useradd --system --no-create-home --shell /usr/sbin/nologin node_exporter

sudo systemctl daemon-reload
sudo systemctl enable --now node_exporter
```

The next step is to tell Prometheus to collect these metrics. See [[06 - Prometheus Configuration]].

> [!note]
> In Kubernetes, it usually runs as a DaemonSet, with a pod on each node. See [[09 - Monitoring Kubernetes]].

---

## Key Takeaways

- The node exporter shows the metrics of a Linux server
- It uses port 9100, at `/metrics`
- On servers, run it as a service
