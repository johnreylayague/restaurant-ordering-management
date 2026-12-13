import "dotenv/config";
import { PrismaMariaDb } from "@prisma/adapter-mariadb";
import { PrismaClient } from "@prisma/client";

const databaseUrl = process.env.DATABASE_URL;
if (!databaseUrl) {
  throw new Error("DATABASE_URL is required.");
}

const prisma = new PrismaClient({
  adapter: new PrismaMariaDb(databaseUrl),
});

async function main() {
  const roles = await prisma.role.findMany();
  const roleBySlug = new Map(roles.map((r) => [r.slug, r.id]));

  // 1. Seed 38 demo staff/customer users (for /admin/staff & /staff/customers)
  const demoStaffRoles = ["cashier", "kitchen", "rider", "manager", "customer"];
  const customerIds: number[] = [];

  for (let i = 1; i <= 38; i++) {
    const num = String(i).padStart(2, "0");
    const email = `demo.member${num}@kusinacentral.ph`;
    const name = `Demo Member ${num}`;
    const roleSlug = demoStaffRoles[(i - 1) % demoStaffRoles.length];

    const user = await prisma.user.upsert({
      where: { email },
      update: {},
      create: {
        name,
        email,
        emailVerified: true,
        isActive: true,
      },
    });

    const roleId = roleBySlug.get(roleSlug);
    if (roleId) {
      await prisma.userRole.upsert({
        where: { userId_roleId: { userId: user.id, roleId } },
        update: {},
        create: { userId: user.id, roleId },
      });
    }

    const profile = await prisma.customerProfile.upsert({
      where: { userId: user.id },
      update: {},
      create: {
        userId: user.id,
        fullName: name,
        email,
        phone: `091700000${num}`,
      },
    });
    customerIds.push(profile.id);
  }

  // 2. Seed 18 demo products (for /staff/menu)
  let defaultCategory = await prisma.category.findFirst({
    orderBy: { id: "asc" },
  });
  if (!defaultCategory) {
    defaultCategory = await prisma.category.create({
      data: { name: "House Specials", slug: "house-specials", sortOrder: 1 },
    });
  }

  const demoDishes = [
    "Chicken Adobo Rice Bowl",
    "Pork Sisig Platter",
    "Beef Kare-Kare",
    "Sinigang na Baboy",
    "Crispy Pata Solo",
    "Lechon Kawali Meal",
    "Bicol Express",
    "Laing with Crispy Pork",
    "Bangus Sisig",
    "Beef Tapa Silog",
    "Longganisa Silog",
    "Tocino Silog",
    "Pancit Canton Special",
    "Palabok Fiesta",
    "Halo-Halo Classic",
    "Leche Flan Slice",
    "Calamansi Iced Tea",
    "Sago't Gulaman",
  ];

  const productIds: { id: number; name: string; price: number }[] = [];
  for (let i = 0; i < 38; i++) {
    const baseDish = demoDishes[i % demoDishes.length];
    const name = i < demoDishes.length ? baseDish : `${baseDish} Deluxe #${i - demoDishes.length + 1}`;
    const slug = `demo-dish-${String(i + 1).padStart(2, "0")}`;
    const price = 145 + (i % 12) * 20;
    const product = await prisma.product.upsert({
      where: { slug },
      update: {},
      create: {
        categoryId: defaultCategory.id,
        name,
        slug,
        description: `Freshly prepared ${name} from Kusina Central.`,
        basePrice: price,
        isAvailable: true,
        isFeatured: i < 4,
        prepTimeMinutes: 10 + (i % 4) * 5,
      },
    });
    productIds.push({ id: product.id, name: product.name, price });
  }

  // 3. Seed 18 demo inventory items (for /staff/inventory)
  const demoIngredients = [
    ["Chicken Thigh", "kg", 25, 5],
    ["Pork Belly", "kg", 18, 5],
    ["Beef Brisket", "kg", 14, 4],
    ["Jasmine Rice", "kg", 60, 15],
    ["Soy Sauce", "L", 12, 3],
    ["Cane Vinegar", "L", 10, 3],
    ["Garlic Bulbs", "kg", 8, 2],
    ["Red Onions", "kg", 9, 2],
    ["Calamansi", "kg", 6, 2],
    ["Cooking Oil", "L", 22, 6],
    ["Tamarind Mix", "pack", 30, 8],
    ["Peanut Butter", "jar", 15, 4],
    ["Coconut Milk", "can", 28, 8],
    ["Eggs (Tray)", "tray", 16, 4],
    ["Canton Noodles", "pack", 24, 6],
    ["Evaporated Milk", "can", 20, 5],
    ["Brown Sugar", "kg", 14, 4],
    ["Green Chili", "kg", 4, 1],
  ] as const;

  for (let i = 0; i < 38; i++) {
    const [baseName, unit, currentStock, reorderLevel] =
      demoIngredients[i % demoIngredients.length];
    const name =
      i < demoIngredients.length
        ? baseName
        : `${baseName} (Batch ${i - demoIngredients.length + 1})`;
    const sku = `DEMO-ING-${String(i + 1).padStart(3, "0")}`;
    await prisma.inventoryItem.upsert({
      where: { sku },
      update: {},
      create: {
        name,
        sku,
        unit,
        currentStock,
        reservedStock: 0,
        reorderLevel,
        isActive: true,
      },
    });
  }

  // 4. Seed 38 demo dining tables (for /staff/tables)
  for (let i = 1; i <= 38; i++) {
    const tableNumber = `T-${String(i).padStart(2, "0")}`;
    await prisma.diningTable.upsert({
      where: { tableNumber },
      update: {},
      create: {
        tableNumber,
        capacity: i % 3 === 0 ? 6 : i % 2 === 0 ? 4 : 2,
        area: i <= 9 ? "Main Hall" : "Patio",
        status: "AVAILABLE",
      },
    });
  }

  // 5. Seed 20 demo orders + payments (for /staff, /staff/orders, /staff/reports)
  const sources = ["WEBSITE", "POS"] as const;
  const fulfillments = ["DINE_IN", "PICKUP", "DELIVERY"] as const;
  const statuses = [
    "PENDING",
    "ACCEPTED",
    "PREPARING",
    "READY",
    "COMPLETED",
  ] as const;
  const paymentMethods = ["CASH", "ONLINE_PLACEHOLDER"] as const;

  for (let i = 1; i <= 40; i++) {
    const orderNumber = `ORD-DEMO-${String(i).padStart(4, "0")}`;
    const existing = await prisma.order.findUnique({ where: { orderNumber } });
    if (existing) continue;

    const dish = productIds[(i - 1) % productIds.length];
    const qty = (i % 3) + 1;
    const subtotal = dish.price * qty;
    const fulfillmentType = fulfillments[(i - 1) % fulfillments.length];
    const deliveryFee = fulfillmentType === "DELIVERY" ? 50 : 0;
    const totalAmount = subtotal + deliveryFee;
    const status = statuses[(i - 1) % statuses.length];
    const isPaid = status === "COMPLETED" || i % 2 === 0;
    const paymentStatus = isPaid ? "PAID" : "PENDING";
    const method = paymentMethods[(i - 1) % paymentMethods.length];

    await prisma.order.create({
      data: {
        orderNumber,
        source: sources[(i - 1) % sources.length],
        fulfillmentType,
        status,
        paymentStatus,
        customerProfileId: customerIds[(i - 1) % customerIds.length],
        subtotal,
        deliveryFee,
        totalAmount,
        items: {
          create: {
            productId: dish.id,
            productNameSnapshot: dish.name,
            unitPriceSnapshot: dish.price,
            quantity: qty,
            lineTotal: subtotal,
          },
        },
        payments: {
          create: {
            method,
            status: paymentStatus,
            amount: totalAmount,
            paidAt: isPaid ? new Date() : null,
          },
        },
      },
    });
  }

  const counts = await Promise.all([
    prisma.user.count(),
    prisma.customerProfile.count(),
    prisma.product.count(),
    prisma.inventoryItem.count(),
    prisma.diningTable.count(),
    prisma.order.count(),
    prisma.payment.count(),
  ]);

  console.log("Demo pagination data seeded successfully:");
  console.log({
    users: counts[0],
    customers: counts[1],
    products: counts[2],
    inventoryItems: counts[3],
    diningTables: counts[4],
    orders: counts[5],
    payments: counts[6],
  });
}

main()
  .catch((err) => {
    console.error(err);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
