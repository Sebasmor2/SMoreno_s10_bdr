// server/tests/api.test.js
import test from "node:test";
import assert from "node:assert/strict";
import request from "supertest";
import app from "../src/index.js";

// 1) Health
test("healthcheck", async () => {
  const res = await request(app).get("/api/health");
  assert.equal(res.status, 200);
  assert.deepEqual(res.body, { ok: true });
});

// 2) /api/pizzas devuelve un array (con o sin datos)
test("pizzas -> array", async () => {
  const res = await request(app).get("/api/pizzas");
  assert.equal(res.status, 200);
  assert.ok(Array.isArray(res.body), "El body debe ser un array");
});

test("crear pedido (si hay pizzas)", async (t) => {
  const pizzas = await request(app).get("/api/pizzas");
  assert.equal(pizzas.status, 200);

  if (!Array.isArray(pizzas.body) || pizzas.body.length === 0) {
    t.diagnostic("No hay pizzas; se omite el test de pedido");
    return;
  }

  const p = pizzas.body[0];
  const payload = {
    userId: 1,
    items: [{ pizzaId: p.id, qty: 1, unitPrice: Number(p.price) }],
  };

  const res = await request(app).post("/api/orders").send(payload);
  assert.equal(res.status, 201);
  assert.ok(res.body?.id, "El pedido debe devolver un id");
});
