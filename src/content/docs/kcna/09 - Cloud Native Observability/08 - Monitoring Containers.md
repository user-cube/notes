---
title: 08 - Monitoring Containers
description: "How to collect metrics from the Docker Engine and from each container with cAdvisor."
---

With Docker, there are two sources of metrics:

| | Docker Engine | cAdvisor |
|---|---|---|
| **About** | Docker itself | Each container |
| **Examples** | Failed builds, time to start or remove containers | CPU, memory, processes and running time of each container |
| **Metrics for each container** | No | Yes |
| **Port in this note** | 9323 | 8080 |

---

## Docker Engine

We add the address of the metrics to `/etc/docker/daemon.json`:

```json
{
  "metrics-addr": "127.0.0.1:9323"
}
```

> [!warning]
> If the file already has other settings, keep them. An error in this file stops Docker from starting.

Restart Docker and check:

```bash
sudo systemctl restart docker
curl http://localhost:9323/metrics
```

> [!note]
> With `127.0.0.1`, only programs on the same machine can read the metrics. If Prometheus runs on another one, use an address that it can reach, protected by a firewall.

---

## cAdvisor

**cAdvisor** (Container Advisor) is a tool from Google, and runs as a container:

```yaml
# compose.yaml
services:
  cadvisor:
    image: ghcr.io/google/cadvisor:v0.62.0
    container_name: cadvisor
    privileged: true
    ports:
      - "127.0.0.1:8080:8080"   # only this machine can access it
    devices:
      - /dev/kmsg
    volumes:
      - /:/rootfs:ro
      - /var/run:/var/run:ro
      - /sys:/sys:ro
      - /var/lib/docker/:/var/lib/docker:ro
      - /dev/disk/:/dev/disk:ro
    restart: unless-stopped
```

```bash
docker compose up -d
curl http://localhost:8080/metrics
```

> [!warning]
> This container has a lot of access to the host, so use a specific version from the official project.
>
> With `"8080:8080"`, the port would be open on all the network interfaces. If Prometheus runs on another machine, use the address of an interface that it can reach, and limit the access with a firewall.

---

## Add to Prometheus

```yaml
# part of prometheus.yml
scrape_configs:
  - job_name: docker
    static_configs:
      - targets: ["localhost:9323"]

  - job_name: cadvisor
    static_configs:
      - targets: ["localhost:8080"]
```

This example is for Prometheus running directly on the host. Inside a container, `localhost` is the container itself, so we need another address.

---

## Query Examples

| Query | Result |
|---|---|
| `rate(container_cpu_usage_seconds_total{name="web"}[5m])` | CPU used by the container `web`, in cores |
| `container_memory_working_set_bytes{name="web"}` | Memory in use |

---

## Key Takeaways

- The metrics of the Docker Engine are about Docker, not about each container
- cAdvisor shows the metrics of each container
- In Kubernetes, the kubelet already includes cAdvisor. See [[09 - Monitoring Kubernetes]]
