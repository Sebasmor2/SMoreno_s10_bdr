// server/src/index.js
import express from "express";
import cors from "cors";
import morgan from "morgan";
import { PrismaClient } from "@prisma/client";
import { fileURLToPath } from "url";

const app = express();
const prisma = new PrismaClient();

app.use(cors());
app.use(express.json());
app.use(morgan("dev"));

/* ---------- Health ---------- */
app.get("/api/health", (_req, res) => res.json({ ok: true }));

/* ---------- Categories ---------- */
app.get("/api/categories", async (_req, res) => {
  const categories = await prisma.category.findMany();
  res.json(categories);
});

/* ---------- Pizzas ---------- */
app.get("/api/pizzas", async (_req, res) => {
  const pizzas = await prisma.pizza.findMany({
    include: { category: true },
  });
  res.json(pizzas);
});

app.post("/api/pizzas", async (req, res) => {
  try {
    const { name, price, categoryId, is_active = true } = req.body;
    if (!name || price === undefined || categoryId === undefined) {
      return res
        .status(400)
        .json({ error: "name, price y categoryId son requeridos" });
    }
    const pizza = await prisma.pizza.create({
      data: {
        name,
        price: Number(price),
        categoryId: Number(categoryId),
        is_active: Boolean(is_active),
      },
    });
    res.status(201).json(pizza);
  } catch (e) {
    res.status(400).json({ error: e.message });
  }
});

app.put("/api/pizzas/:id", async (req, res) => {
  try {
    const id = Number(req.params.id);
    const { name, price, categoryId, is_active } = req.body;

    const data = {};
    if (name !== undefined) data.name = name;
    if (price !== undefined) data.price = Number(price);
    if (categoryId !== undefined) data.categoryId = Number(categoryId);
    if (is_active !== undefined) data.is_active = Boolean(is_active);

    const pizza = await prisma.pizza.update({ where: { id }, data });
    res.json(pizza);
  } catch (e) {
    res.status(400).json({ error: e.message });
  }
});

app.delete("/api/pizzas/:id", async (req, res) => {
  try {
    const id = Number(req.params.id);
    await prisma.pizza.delete({ where: { id } });
    res.status(204).end();
  } catch (e) {
    res.status(400).json({ error: e.message });
  }
});

/* ---------- Orders ---------- */
app.post("/api/orders", async (req, res) => {
  try {
    const { userId, items } = req.body;
    if (!userId || !Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ error: "userId e items[] son requeridos" });
    }

    const created = await prisma.$transaction(async (tx) => {
      const order = await tx.order.create({
        data: { userId: Number(userId) }, // status = "PENDING" por default (schema)
      });

      // Crear items
      await Promise.all(
        items.map((it) =>
          tx.orderItem.create({
            data: {
              orderId: order.id,
              pizzaId: Number(it.pizzaId),
              qty: Number(it.qty),
              unitPrice: Number(it.unitPrice),
            },
          })
        )
      );

      return order;
    });

    const full = await prisma.order.findUnique({
      where: { id: created.id },
      include: { items: { include: { pizza: true } }, user: true },
    });

    res.status(201).json(full);
  } catch (e) {
    res.status(400).json({ error: e.message });
  }
});

app.get("/api/orders/:id", async (req, res) => {
  try {
    const id = Number(req.params.id);
    const order = await prisma.order.findUnique({
      where: { id },
      include: { items: { include: { pizza: true } }, user: true },
    });
    if (!order) return res.status(404).json({ error: "Not found" });
    res.json(order);
  } catch (e) {
    res.status(400).json({ error: e.message });
  }
});

/* ---------- Start only when run directly ---------- */
const PORT = process.env.PORT || 4000;
const isMain = process.argv[1] === fileURLToPath(import.meta.url);

if (isMain) {
  app.listen(PORT, () => {
    console.log(`Server running at http://localhost:${PORT}`);
  });
}

export default app;
