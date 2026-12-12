import "dotenv/config";
import { PrismaMariaDb } from "@prisma/adapter-mariadb";
import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const adapter = new PrismaMariaDb(process.env.DATABASE_URL!);
const prisma = new PrismaClient({ adapter });

async function main() {
  const email = "admin@local.dev";
  const passwordHash = await bcrypt.hash("admin12345", 10);

  await prisma.adminUser.upsert({
    where: { email },
    update: {},
    create: {
      email,
      name: "Store Admin",
      passwordHash,
    },
  });

  const drinks = await prisma.category.upsert({
    where: { name: "Drinks" },
    update: {},
    create: { name: "Drinks", sortOrder: 1 },
  });

  const mains = await prisma.category.upsert({
    where: { name: "Mains" },
    update: {},
    create: { name: "Mains", sortOrder: 2 },
  });

  const existingItems = await prisma.menuItem.count();
  if (existingItems === 0) {
    await prisma.menuItem.createMany({
      data: [
        {
          name: "Iced Latte",
          description: "Double espresso over chilled milk and ice.",
          priceCents: 450,
          categoryId: drinks.id,
        },
        {
          name: "Matcha Lemonade",
          description: "Refreshing ceremonial matcha with fresh lemon.",
          priceCents: 500,
          categoryId: drinks.id,
        },
        {
          name: "Classic Cheeseburger",
          description: "Grilled beef patty, cheddar, lettuce, house sauce.",
          priceCents: 1150,
          categoryId: mains.id,
        },
        {
          name: "Crispy Chicken Bowl",
          description: "Steamed rice, crispy chicken, sesame slaw.",
          priceCents: 1050,
          categoryId: mains.id,
        },
      ],
    });
  }

  for (const num of [1, 2]) {
    await prisma.diningTable.upsert({
      where: { number: num },
      update: {},
      create: { number: num, label: `Table ${num}` },
    });
  }

  console.log("Seeded admin, sample menu, and tables 1-2.");
}

main()
  .catch((err) => {
    console.error("Seed error:", err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
