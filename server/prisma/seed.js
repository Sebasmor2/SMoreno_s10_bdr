import { PrismaClient } from "@prisma/client";
const prisma = new PrismaClient();

async function ensureCategory(name) {
  // Como name es @unique en Category, podemos usar upsert
  const cat = await prisma.category.upsert({
    where: { name },
    update: {},
    create: { name },
  });
  return cat;
}

async function ensureUser(email, data) {
  const u = await prisma.user.upsert({
    where: { email },
    update: {},
    create: data,
  });
  return u;
}

async function ensurePizza({ name, price, categoryId, is_active = true }) {
  const existing = await prisma.pizza.findFirst({ where: { name, categoryId } });
  if (existing) {
    // si el precio cambió, actualiza
    if (Number(existing.price) !== Number(price) || existing.is_active !== is_active) {
      return prisma.pizza.update({
        where: { id: existing.id },
        data: { price, is_active }
      });
    }
    return existing;
  }
  return prisma.pizza.create({ data: { name, price, categoryId, is_active } });
}


async function main() {
  // Categorías
  const classic   = await ensureCategory("Clásicas");
  const special   = await ensureCategory("Especiales");
  const veggie    = await ensureCategory("Veggie");

  // Pizzas base
await ensurePizza({ name: "Margarita", price: 7500, categoryId: classic.id });
await ensurePizza({ name: "Pepperoni", price: 8200, categoryId: classic.id });

  // Usuario admin
  await ensureUser("admin@pizza.local", {
    name: "Admin",
    email: "admin@pizza.local",
    role: "admin",
  });

  console.log("Seed completed ✅");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
