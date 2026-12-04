
const { test } = require("node:test");
const assert = require("node:assert");
const app = require("../src/server");

const server = app.listen(0);

test("GET /health returns healthy frontend status", async () => {
    const response = await fetch(`http://localhost:${server.address().port}/health`);
    const data = await response.json();

    assert.strictEqual(response.status, 200);
    assert.deepStrictEqual(data, {
        status: "healthy",
        service: "frontend"
    });
});

test("GET /info returns frontend information", async () => {
    const response = await fetch(`http://localhost:${server.address().port}/info`);
    const data = await response.json();

    assert.strictEqual(response.status, 200);
    assert.strictEqual(data.service, "frontend");
    assert.strictEqual(data.version, "1.0.0");
});

test("GET /unknown returns 404", async () => {
    const response = await fetch(`http://localhost:${server.address().port}/unknown`);

    assert.strictEqual(response.status, 404);
});

test("Close frontend test server", () => {
    server.close();
});
