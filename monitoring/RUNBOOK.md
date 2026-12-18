# Week 5 - Observability Runbook

## Overview
This monitoring stack uses Prometheus, Grafana, and Alertmanager to monitor the frontend and backend microservices.

The monitoring demonstration runs separately through Docker Compose and does not replace the Kubernetes deployment.

## Services
| Service | URL | Purpose |
|---|---|---|
| Prometheus | http://localhost:9090 | Metrics collection and alert evaluation |
| Grafana | http://localhost:3002 | Monitoring dashboards |
| Alertmanager | http://localhost:9093 | Alert grouping and management |
| Frontend | http://localhost:3000/health | Frontend health check |
| Backend | http://localhost:4000/health | Backend health check |

## Metrics
- http_requests_total: HTTP request count.
- http_request_duration_seconds: HTTP request duration.
- Default Node.js process metrics.

## Grafana Dashboard
The provisioned dashboard contains:
1. HTTP Request Rate
2. HTTP 5xx Error Rate
3. P95 Request Latency

## Alert Rules
- FrontendDown: triggers when the frontend scrape target is unavailable.
- BackendDown: triggers when the backend scrape target is unavailable.
- HighHTTP5xxRate: triggers when the HTTP 5xx rate exceeds the configured threshold.

## Alert Testing and Recovery
1. Check Prometheus targets at http://localhost:9090/targets.
2. Stop the frontend using `docker compose stop frontend`.
3. Wait for the alert evaluation period.
4. Verify FrontendDown in Prometheus Alerts.
5. Verify the alert is received in Alertmanager.
6. Restore the frontend using `docker compose start frontend`.
7. Verify that all targets return to UP.

## Troubleshooting
- Check service status: `docker compose ps`
- View logs: `docker compose logs --tail 50`
- Restart monitoring: `docker compose restart`
- Check Prometheus targets: http://localhost:9090/targets
- Check active alerts: http://localhost:9090/alerts

## Notification Note
Alertmanager receives and groups alerts in its UI. External email, Slack, or webhook delivery has not been configured.

## Resource Management
Docker Compose services have memory and CPU limits to reduce resource consumption on the development machine.
