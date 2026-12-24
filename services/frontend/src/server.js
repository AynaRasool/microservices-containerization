
const express = require("express");
const client = require("@prometheus-io/client");

const app = express();
const PORT = process.env.PORT || 3000;
const APP_VERSION = process.env.APP_VERSION || "unknown";

// Collect default Node.js process metrics.
client.collectDefaultMetrics({
    eventLoopMonitoringPrecision: 100
});

// Count HTTP requests.
const httpRequestsTotal = new client.Counter({
    name: "http_requests_total",
    help: "Total number of HTTP requests",
    labelNames: ["method", "route", "status_code", "service", "version"]
});

// Measure HTTP request duration.
const httpRequestDuration = new client.Histogram({
    name: "http_request_duration_seconds",
    help: "HTTP request duration in seconds",
    labelNames: ["method", "route", "status_code", "service", "version"],
    buckets: [0.005, 0.01, 0.05, 0.1, 0.5, 1, 2, 5]
});

// HTTP metrics middleware.
app.use((req, res, next) => {
    // Exclude Prometheus scraping requests.
    if (req.path === "/metrics") {
        return next();
    }

    const start = process.hrtime.bigint();

    res.on("finish", () => {
        const route = req.route?.path
            ? `${req.baseUrl}${req.route.path}`
            : "unmatched";

        const labels = {
            method: req.method,
            route,
            status_code: String(res.statusCode),
            service: "frontend",
            version: APP_VERSION
        };

        const durationSeconds =
            Number(process.hrtime.bigint() - start) / 1e9;

        httpRequestsTotal.inc(labels);
        httpRequestDuration.observe(labels, durationSeconds);
    });

    next();
});

// Health check endpoint.
app.get("/health", (req, res) => {
    res.status(200).json({
        status: "healthy",
        service: "frontend"
    });
});

// Service information endpoint.
app.get("/info", (req, res) => {
    res.status(200).json({
        service: "frontend",
        description: "Frontend HTTP microservice",
        version: "1.0.0",
        port: PORT
    });
});

// Prometheus metrics endpoint.
app.get("/metrics", async (req, res, next) => {
    try {
        res.set("Content-Type", client.register.contentType);
        res.end(await client.register.metrics());
    } catch (error) {
        next(error);
    }
});

// Start server.
if (require.main === module) {
    app.listen(PORT, "0.0.0.0", () => {
        console.log(`Frontend service running on port ${PORT}`);
    });
}

module.exports = app;
