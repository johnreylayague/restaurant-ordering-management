import "dotenv/config";
import { PrismaMariaDb } from "@prisma/adapter-mariadb";
import { PrismaClient } from "@prisma/client";
import { hashPassword } from "better-auth/crypto";
import {
  PERMISSIONS,
  type PermissionCode,
  type RoleSlug,
} from "../src/features/authentication/constants/permissions.constants";
import { ROUTES } from "../src/lib/constants/routes";

const databaseUrl = process.env.DATABASE_URL;
if (!databaseUrl) {
  throw new Error("DATABASE_URL is required to run seed.");
}

const prisma = new PrismaClient({
  adapter: new PrismaMariaDb(databaseUrl),
});

const PERMISSION_DESCRIPTIONS: Record<PermissionCode, string> = {
  [PERMISSIONS.CUSTOMER_ACCESS]:
    "Sign in to the Customer Portal to browse the menu, place orders, and track order history.",
  [PERMISSIONS.ADMIN_ACCESS]:
    "Sign in to the Admin Portal and access administrative tools.",
  [PERMISSIONS.RBAC_VIEW]:
    "View roles, permissions, groups, and page access rules in the RBAC dashboard.",
  [PERMISSIONS.RBAC_CREATE]:
    "Create new roles, permissions, groups, and page access rules.",
  [PERMISSIONS.RBAC_UPDATE]:
    "Edit roles, assign permissions, and update page access rules.",
  [PERMISSIONS.RBAC_DELETE]:
    "Delete non-system roles, permissions, groups, and page rules.",
  [PERMISSIONS.RBAC_USER_DEACTIVATE]:
    "Deactivate or reactivate user accounts without permanently deleting them.",
  [PERMISSIONS.STAFF_VIEW]:
    "View staff directory, user accounts, and assigned roles.",
  [PERMISSIONS.STAFF_MANAGE]:
    "Create, edit, activate, or deactivate staff accounts and assign their roles.",
  [PERMISSIONS.SETTINGS_VIEW]:
    "View restaurant-wide settings such as tax rate, delivery fee, and stock rules.",
  [PERMISSIONS.SETTINGS_MANAGE]:
    "Update restaurant-wide settings such as tax rate, delivery fee, and stock rules.",
  [PERMISSIONS.CMS_VIEW]:
    "View custom CMS pages, their URLs, visibility status, and SEO meta tags.",
  [PERMISSIONS.CMS_MANAGE]:
    "Create, edit, publish, and unpublish custom customer-facing CMS pages.",
  [PERMISSIONS.CMS_DELETE]:
    "Permanently delete custom CMS pages.",
  [PERMISSIONS.SEO_VIEW]:
    "View SEO meta tags, indexing settings, and social preview settings for all routes.",
  [PERMISSIONS.SEO_SAVE]:
    "Save and update SEO meta tags, Open Graph previews, and indexing settings.",
  [PERMISSIONS.SEO_RESET]:
    "Reset a route's custom SEO meta tags back to default values.",
  [PERMISSIONS.STAFF_ACCESS]:
    "Sign in to the Staff Portal and access staff operations.",
  [PERMISSIONS.STAFF_DASHBOARD_VIEW]:
    "View the staff operations dashboard.",
  [PERMISSIONS.POS_VIEW]:
    "Use the Point of Sale (POS) terminal to take walk-in and dine-in orders.",
  [PERMISSIONS.KDS_VIEW]:
    "View and update incoming kitchen tickets on the Kitchen Display System (KDS).",
  [PERMISSIONS.ORDERS_VIEW]:
    "View customer and POS orders, order details, and live status.",
  [PERMISSIONS.ORDERS_MANAGE]:
    "Update order statuses, prepare orders, and handle order cancellations.",
  [PERMISSIONS.PAYMENTS_MANAGE]:
    "Record cash/online payments and verify payment statuses.",
  [PERMISSIONS.PAYMENTS_REFUND]:
    "Issue payment refunds for cancelled or disputed orders.",
  [PERMISSIONS.MENU_VIEW]:
    "View menu categories, products, variants, add-on groups, and availability.",
  [PERMISSIONS.MENU_MANAGE]:
    "Create, edit, and toggle availability of menu categories and products.",
  [PERMISSIONS.INVENTORY_VIEW]:
    "View ingredient stock levels, low-stock alerts, and recipes.",
  [PERMISSIONS.INVENTORY_ADJUST]:
    "Adjust ingredient quantities, log restocks, and record stock wastage.",
  [PERMISSIONS.TABLES_VIEW]:
    "View restaurant tables, seating status, and active dining sessions.",
  [PERMISSIONS.TABLES_MANAGE]:
    "Create tables and open or close active dining sessions.",
  [PERMISSIONS.DELIVERY_VIEW]:
    "View delivery orders, addresses, and delivery dispatch statuses.",
  [PERMISSIONS.DELIVERY_MANAGE]:
    "Assign riders and update delivery statuses for outgoing orders.",
  [PERMISSIONS.CUSTOMERS_VIEW]:
    "View customer profiles, contact details, and order history.",
  [PERMISSIONS.REPORTS_VIEW]:
    "View sales summaries, revenue reports, and operational analytics.",
  [PERMISSIONS.CUSTOMER_PROFILE_VIEW]:
    "View and manage your customer profile and saved addresses.",
  [PERMISSIONS.CUSTOMER_ORDERS_VIEW]:
    "View your customer order history and live order details.",
};

const DEFAULT_ROLE_PERMISSIONS: Record<RoleSlug, PermissionCode[]> = {
  admin: Object.values(PERMISSIONS),
  manager: [
    PERMISSIONS.STAFF_ACCESS,
    PERMISSIONS.STAFF_DASHBOARD_VIEW,
    PERMISSIONS.POS_VIEW,
    PERMISSIONS.KDS_VIEW,
    PERMISSIONS.MENU_VIEW,
    PERMISSIONS.MENU_MANAGE,
    PERMISSIONS.ORDERS_VIEW,
    PERMISSIONS.ORDERS_MANAGE,
    PERMISSIONS.PAYMENTS_MANAGE,
    PERMISSIONS.PAYMENTS_REFUND,
    PERMISSIONS.INVENTORY_VIEW,
    PERMISSIONS.INVENTORY_ADJUST,
    PERMISSIONS.TABLES_VIEW,
    PERMISSIONS.TABLES_MANAGE,
    PERMISSIONS.DELIVERY_VIEW,
    PERMISSIONS.DELIVERY_MANAGE,
    PERMISSIONS.CUSTOMERS_VIEW,
    PERMISSIONS.REPORTS_VIEW,
  ],
  cashier: [
    PERMISSIONS.STAFF_ACCESS,
    PERMISSIONS.STAFF_DASHBOARD_VIEW,
    PERMISSIONS.POS_VIEW,
    PERMISSIONS.ORDERS_VIEW,
    PERMISSIONS.ORDERS_MANAGE,
    PERMISSIONS.PAYMENTS_MANAGE,
    PERMISSIONS.TABLES_VIEW,
    PERMISSIONS.TABLES_MANAGE,
    PERMISSIONS.CUSTOMERS_VIEW,
  ],
  kitchen: [
    PERMISSIONS.STAFF_ACCESS,
    PERMISSIONS.STAFF_DASHBOARD_VIEW,
    PERMISSIONS.KDS_VIEW,
    PERMISSIONS.ORDERS_VIEW,
  ],
  rider: [
    PERMISSIONS.STAFF_ACCESS,
    PERMISSIONS.STAFF_DASHBOARD_VIEW,
    PERMISSIONS.DELIVERY_VIEW,
    PERMISSIONS.DELIVERY_MANAGE,
    PERMISSIONS.ORDERS_VIEW,
  ],
  customer: [
    PERMISSIONS.CUSTOMER_ACCESS,
    PERMISSIONS.CUSTOMER_PROFILE_VIEW,
    PERMISSIONS.CUSTOMER_ORDERS_VIEW,
  ],
};

const ROLE_LABELS: Record<RoleSlug, { name: string; description: string }> = {
  admin: { name: "Administrator", description: "Full system access" },
  manager: {
    name: "Restaurant Manager",
    description: "Operations, menu, inventory, refunds, and reports",
  },
  cashier: {
    name: "Cashier / FOH",
    description: "POS ordering, tables, and payment collection",
  },
  kitchen: {
    name: "Kitchen Staff",
    description: "Kitchen Display System (KDS) access only",
  },
  rider: {
    name: "Delivery Rider",
    description: "Assigned delivery order fulfillment",
  },
  customer: {
    name: "Customer",
    description: "Online ordering and order tracking",
  },
};

async function main() {
  // 1. Ensure singleton RestaurantSettings exists
  await prisma.restaurantSettings.upsert({
    where: { id: 1 },
    update: {},
    create: {
      id: 1,
      restaurantName: "Kusina Central",
      currencyCode: "PHP",
      taxRate: 12.0,
      taxInclusive: true,
      defaultDeliveryFee: 50.0,
      allowNegativeStock: false,
    },
  });

  // 2. Clean cutover: remove any legacy colon-syntax permissions and upsert dot-syntax permissions
  await prisma.permission.deleteMany({
    where: { code: { contains: ":" } },
  });

  const formatPermissionName = (code: string) =>
    code
      .split(".")
      .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
      .join(" ");

  const permissionMap = new Map<string, number>();
  for (const code of Object.values(PERMISSIONS)) {
    const name = formatPermissionName(code);
    const description = PERMISSION_DESCRIPTIONS[code];
    const perm = await prisma.permission.upsert({
      where: { code },
      update: { name, description },
      create: { code, name, description },
    });
    permissionMap.set(code, perm.id);
  }

  // 3. Upsert all roles and their permissions
  for (const [slug, codes] of Object.entries(DEFAULT_ROLE_PERMISSIONS) as [
    RoleSlug,
    string[],
  ][]) {
    const meta = ROLE_LABELS[slug];
    const role = await prisma.role.upsert({
      where: { slug },
      update: { name: meta.name, description: meta.description },
      create: {
        slug,
        name: meta.name,
        description: meta.description,
        isSystem: true,
      },
    });

    for (const code of codes) {
      const permissionId = permissionMap.get(code);
      if (!permissionId) continue;
      await prisma.rolePermission.upsert({
        where: {
          roleId_permissionId: {
            roleId: role.id,
            permissionId,
          },
        },
        update: {},
        create: {
          roleId: role.id,
          permissionId,
        },
      });
    }
  }

  // 4. Seed default demo admin account for local development
  const adminEmail = "admin@kusinacentral.ph";
  const adminRole = await prisma.role.findUniqueOrThrow({
    where: { slug: "admin" },
  });

  const existingAdmin = await prisma.user.findUnique({
    where: { email: adminEmail },
  });

  let adminUserId = existingAdmin?.id;
  if (!adminUserId) {
    const passwordHash = await hashPassword("Admin1234!");
    const createdAdmin = await prisma.user.create({
      data: {
        name: "Kusina Admin",
        email: adminEmail,
        emailVerified: true,
      },
    });
    adminUserId = createdAdmin.id;
    await prisma.account.create({
      data: {
        userId: adminUserId,
        accountId: adminUserId,
        providerId: "credential",
        password: passwordHash,
      },
    });
  } else {
    const passwordHash = await hashPassword("Admin1234!");
    const existingAccount = await prisma.account.findFirst({
      where: { userId: adminUserId, providerId: "credential" },
    });
    if (existingAccount) {
      await prisma.account.update({
        where: { id: existingAccount.id },
        data: { accountId: adminUserId, password: passwordHash },
      });
    } else {
      await prisma.account.create({
        data: {
          userId: adminUserId,
          accountId: adminUserId,
          providerId: "credential",
          password: passwordHash,
        },
      });
    }
  }

  await prisma.userRole.upsert({
    where: {
      userId_roleId: {
        userId: adminUserId,
        roleId: adminRole.id,
      },
    },
    update: {},
    create: {
      userId: adminUserId,
      roleId: adminRole.id,
    },
  });

  // 4b. Seed default customer account (customer@kusinacentral.ph / Customer123!)
  const customerRole = await prisma.role.findUniqueOrThrow({
    where: { slug: "customer" },
  });
  const customerEmail = "customer@kusinacentral.ph";
  const customerPasswordHash = await hashPassword("Customer123!");

  let customerUser = await prisma.user.findUnique({
    where: { email: customerEmail },
  });
  if (!customerUser) {
    customerUser = await prisma.user.create({
      data: {
        name: "Juan Dela Cruz",
        email: customerEmail,
        emailVerified: true,
      },
    });
  }

  const existingCustomerAccount = await prisma.account.findFirst({
    where: { userId: customerUser.id, providerId: "credential" },
  });
  if (existingCustomerAccount) {
    await prisma.account.update({
      where: { id: existingCustomerAccount.id },
      data: { accountId: customerUser.id, password: customerPasswordHash },
    });
  } else {
    await prisma.account.create({
      data: {
        userId: customerUser.id,
        accountId: customerUser.id,
        providerId: "credential",
        password: customerPasswordHash,
      },
    });
  }

  await prisma.userRole.upsert({
    where: {
      userId_roleId: {
        userId: customerUser.id,
        roleId: customerRole.id,
      },
    },
    update: {},
    create: {
      userId: customerUser.id,
      roleId: customerRole.id,
    },
  });

  await prisma.customerProfile.upsert({
    where: { userId: customerUser.id },
    update: {},
    create: {
      userId: customerUser.id,
      fullName: customerUser.name,
    },
  });

  // 4c. Seed default staff accounts (Staff123!)
  const staffPasswordHash = await hashPassword("Staff123!");
  const staffAccounts: { name: string; email: string; roleSlug: RoleSlug }[] = [
    { name: "Maria Santos (Manager)", email: "manager@kusinacentral.ph", roleSlug: "manager" },
    { name: "Carlo Reyes (Cashier)", email: "cashier@kusinacentral.ph", roleSlug: "cashier" },
    { name: "Chef Lito (Kitchen)", email: "kitchen@kusinacentral.ph", roleSlug: "kitchen" },
    { name: "Mark Cruz (Rider)", email: "rider@kusinacentral.ph", roleSlug: "rider" },
  ];

  for (const s of staffAccounts) {
    const role = await prisma.role.findUniqueOrThrow({ where: { slug: s.roleSlug } });
    let user = await prisma.user.findUnique({ where: { email: s.email } });
    if (!user) {
      user = await prisma.user.create({
        data: { name: s.name, email: s.email, emailVerified: true },
      });
    }
    const acct = await prisma.account.findFirst({
      where: { userId: user.id, providerId: "credential" },
    });
    if (acct) {
      await prisma.account.update({
        where: { id: acct.id },
        data: { accountId: user.id, password: staffPasswordHash },
      });
    } else {
      await prisma.account.create({
        data: {
          userId: user.id,
          accountId: user.id,
          providerId: "credential",
          password: staffPasswordHash,
        },
      });
    }
    await prisma.userRole.upsert({
      where: { userId_roleId: { userId: user.id, roleId: role.id } },
      update: {},
      create: { userId: user.id, roleId: role.id },
    });
  }

  // 5. Seed sample Filipino menu categories, products, variants, and add-ons
  const silogCat = await prisma.category.upsert({
    where: { slug: "silog-meals" },
    update: {},
    create: {
      name: "Silog Meals",
      slug: "silog-meals",
      description: "All-day Filipino breakfast plates served with garlic rice and fried egg.",
      sortOrder: 1,
      isActive: true,
    },
  });

  const mainsCat = await prisma.category.upsert({
    where: { slug: "main-dishes" },
    update: {},
    create: {
      name: "Main Dishes",
      slug: "main-dishes",
      description: "Classic savory ulam perfect for solo dining or sharing.",
      sortOrder: 2,
      isActive: true,
    },
  });

  const drinksCat = await prisma.category.upsert({
    where: { slug: "beverages" },
    update: {},
    create: {
      name: "Beverages",
      slug: "beverages",
      description: "Refreshing house-made drinks and iced coffee.",
      sortOrder: 3,
      isActive: true,
    },
  });

  const tapsilog = await prisma.product.upsert({
    where: { slug: "tapsilog" },
    update: {},
    create: {
      categoryId: silogCat.id,
      name: "Beef Tapsilog",
      slug: "tapsilog",
      description: "Marinated beef tapa with sinangag and sunny-side-up egg.",
      basePrice: 185.0,
      prepTimeMinutes: 12,
      isAvailable: true,
      isFeatured: true,
    },
  });

  await prisma.product.upsert({
    where: { slug: "tocilog" },
    update: {},
    create: {
      categoryId: silogCat.id,
      name: "Pork Tocilog",
      slug: "tocilog",
      description: "Sweet cured pork tocino with garlic rice and fried egg.",
      basePrice: 175.0,
      prepTimeMinutes: 12,
      isAvailable: true,
      isFeatured: false,
    },
  });

  const sisig = await prisma.product.upsert({
    where: { slug: "pork-sisig" },
    update: {},
    create: {
      categoryId: mainsCat.id,
      name: "Sizzling Pork Sisig",
      slug: "pork-sisig",
      description: "Crispy chopped pork with calamansi, chili, and onions.",
      basePrice: 245.0,
      prepTimeMinutes: 15,
      isAvailable: true,
      isFeatured: true,
    },
  });

  const adobo = await prisma.product.upsert({
    where: { slug: "chicken-adobo" },
    update: {},
    create: {
      categoryId: mainsCat.id,
      name: "Classic Chicken Adobo",
      slug: "chicken-adobo",
      description: "Braised chicken in soy sauce, vinegar, garlic, and bay leaves.",
      basePrice: 215.0,
      prepTimeMinutes: 15,
      isAvailable: true,
      isFeatured: false,
    },
  });

  await prisma.product.upsert({
    where: { slug: "calamansi-juice" },
    update: {},
    create: {
      categoryId: drinksCat.id,
      name: "Fresh Calamansi Juice",
      slug: "calamansi-juice",
      description: "Chilled freshly squeezed calamansi with honey.",
      basePrice: 75.0,
      prepTimeMinutes: 5,
      isAvailable: true,
      isFeatured: false,
    },
  });

  await prisma.product.upsert({
    where: { slug: "iced-barako-coffee" },
    update: {},
    create: {
      categoryId: drinksCat.id,
      name: "Iced Barako Coffee",
      slug: "iced-barako-coffee",
      description: "Bold Batangas barako brewed strong over ice.",
      basePrice: 110.0,
      prepTimeMinutes: 5,
      isAvailable: true,
      isFeatured: false,
    },
  });

  // Seed variants if none exist for sisig/adobo
  const sisigVariants = await prisma.productVariant.count({
    where: { productId: sisig.id },
  });
  if (sisigVariants === 0) {
    await prisma.productVariant.createMany({
      data: [
        { productId: sisig.id, name: "Solo", priceDelta: 0, sortOrder: 1 },
        { productId: sisig.id, name: "Sharing (2-3 pax)", priceDelta: 140, sortOrder: 2 },
      ],
    });
  }

  const adoboVariants = await prisma.productVariant.count({
    where: { productId: adobo.id },
  });
  if (adoboVariants === 0) {
    await prisma.productVariant.createMany({
      data: [
        { productId: adobo.id, name: "Solo", priceDelta: 0, sortOrder: 1 },
        { productId: adobo.id, name: "Sharing (2-3 pax)", priceDelta: 120, sortOrder: 2 },
      ],
    });
  }

  // Seed sample add-on group & add-ons
  let extrasGroup = await prisma.addonGroup.findFirst({
    where: { name: "Extra Sides" },
  });
  if (!extrasGroup) {
    extrasGroup = await prisma.addonGroup.create({
      data: {
        name: "Extra Sides",
        minSelect: 0,
        maxSelect: 3,
        isRequired: false,
        addons: {
          create: [
            { name: "Extra Fried Egg", price: 25, sortOrder: 1 },
            { name: "Extra Garlic Rice", price: 45, sortOrder: 2 },
            { name: "Chili Oil", price: 15, sortOrder: 3 },
          ],
        },
      },
    });
  }

  for (const prodId of [tapsilog.id, sisig.id]) {
    await prisma.productAddonGroup.upsert({
      where: {
        productId_addonGroupId: {
          productId: prodId,
          addonGroupId: extrasGroup.id,
        },
      },
      update: {},
      create: {
        productId: prodId,
        addonGroupId: extrasGroup.id,
        sortOrder: 1,
      },
    });
  }

  // 6. Seed default RBAC groups & initial Page registry
  const adminGroup = await prisma.group.upsert({
    where: { name: "Administrators" },
    update: { description: "Full platform administration group" },
    create: {
      name: "Administrators",
      description: "Full platform administration group",
    },
  });

  const opsGroup = await prisma.group.upsert({
    where: { name: "Restaurant Operations" },
    update: { description: "Front-of-house, kitchen, and daily operations" },
    create: {
      name: "Restaurant Operations",
      description: "Front-of-house, kitchen, and daily operations",
    },
  });

  await prisma.groupRole.upsert({
    where: { groupId_roleId: { groupId: adminGroup.id, roleId: adminRole.id } },
    update: {},
    create: { groupId: adminGroup.id, roleId: adminRole.id },
  });

  const opsRoleSlugs: RoleSlug[] = ["manager", "cashier", "kitchen"];
  for (const slug of opsRoleSlugs) {
    const r = await prisma.role.findUnique({ where: { slug } });
    if (!r) continue;
    await prisma.groupRole.upsert({
      where: { groupId_roleId: { groupId: opsGroup.id, roleId: r.id } },
      update: {},
      create: { groupId: opsGroup.id, roleId: r.id },
    });
  }

  await prisma.userGroup.upsert({
    where: { userId_groupId: { userId: adminUserId, groupId: adminGroup.id } },
    update: {},
    create: { userId: adminUserId, groupId: adminGroup.id },
  });


  // Remove stale non-existent /admin/* operational routes and hardcoded system fallback pages
  await prisma.page.deleteMany({
    where: {
      pathPattern: {
        in: [
          "/admin",
          "/admin/orders",
          "/admin/pos",
          "/admin/kds",
          "/admin/menu",
          "/admin/inventory",
          "/admin/tables",
          "/admin/delivery",
          "/admin/customers",
          "/admin/reports",
          "/admin/settings",
          "/choose-portal",
          "/forbidden",
          "/no-pages",
        ],
      },
    },
  });

  const initialPages: {
    pathPattern: string;
    displayName: string;
    sortOrder: number;
    icon: string;
    permissionCode: string | null;
    isPublic: boolean;
    showInNav?: boolean;
  }[] = [
    { pathPattern: "/", displayName: "Home", sortOrder: 1, icon: "LuHouse", permissionCode: null, isPublic: true },
    { pathPattern: "/menu", displayName: "Menu", sortOrder: 2, icon: "LuUtensils", permissionCode: null, isPublic: true },
    { pathPattern: "/customer/orders", displayName: "My Orders", sortOrder: 3, icon: "LuReceipt", permissionCode: PERMISSIONS.CUSTOMER_ORDERS_VIEW, isPublic: false },
    { pathPattern: "/customer/orders/[id]", displayName: "Order Details", sortOrder: 4, icon: "LuFileText", permissionCode: PERMISSIONS.CUSTOMER_ORDERS_VIEW, isPublic: false, showInNav: false },
    { pathPattern: "/customer/profile", displayName: "My Profile", sortOrder: 5, icon: "LuUser", permissionCode: PERMISSIONS.CUSTOMER_PROFILE_VIEW, isPublic: false },
    { pathPattern: ROUTES.AUTH.SIGN_IN, displayName: "Customer Sign In", sortOrder: 6, icon: "LuLogIn", permissionCode: null, isPublic: true, showInNav: false },
    { pathPattern: ROUTES.AUTH.SIGN_UP, displayName: "Customer Sign Up", sortOrder: 7, icon: "LuUserPlus", permissionCode: null, isPublic: true, showInNav: false },
    { pathPattern: ROUTES.AUTH.STAFF_SIGN_IN, displayName: "Staff Sign In", sortOrder: 8, icon: "LuLogIn", permissionCode: null, isPublic: true, showInNav: false },
    { pathPattern: ROUTES.AUTH.ADMIN_SIGN_IN, displayName: "Admin Sign In", sortOrder: 9, icon: "LuLogIn", permissionCode: null, isPublic: true, showInNav: false },
    { pathPattern: ROUTES.AUTH.FORGOT_PASSWORD, displayName: "Forgot Password", sortOrder: 9, icon: "LuKeyRound", permissionCode: null, isPublic: true, showInNav: false },
    { pathPattern: ROUTES.AUTH.RESET_PASSWORD, displayName: "Reset Password", sortOrder: 9, icon: "LuKeyRound", permissionCode: null, isPublic: true, showInNav: false },
    { pathPattern: ROUTES.AUTH.VERIFY_EMAIL, displayName: "Verify Email", sortOrder: 9, icon: "LuMailCheck", permissionCode: null, isPublic: true, showInNav: false },
    { pathPattern: "/staff", displayName: "Dashboard", sortOrder: 10, icon: "LuLayoutDashboard", permissionCode: PERMISSIONS.STAFF_DASHBOARD_VIEW, isPublic: false },
    { pathPattern: "/staff/orders", displayName: "Orders", sortOrder: 20, icon: "LuShoppingBag", permissionCode: PERMISSIONS.ORDERS_VIEW, isPublic: false },
    { pathPattern: "/staff/pos", displayName: "POS", sortOrder: 30, icon: "LuMonitor", permissionCode: PERMISSIONS.POS_VIEW, isPublic: false },
    { pathPattern: "/staff/kds", displayName: "Kitchen (KDS)", sortOrder: 40, icon: "LuChefHat", permissionCode: PERMISSIONS.KDS_VIEW, isPublic: false },
    { pathPattern: "/staff/menu", displayName: "Menu Management", sortOrder: 50, icon: "LuUtensils", permissionCode: PERMISSIONS.MENU_VIEW, isPublic: false },
    { pathPattern: "/staff/inventory", displayName: "Inventory", sortOrder: 60, icon: "LuBoxes", permissionCode: PERMISSIONS.INVENTORY_VIEW, isPublic: false },
    { pathPattern: "/staff/tables", displayName: "Tables", sortOrder: 70, icon: "LuClipboardList", permissionCode: PERMISSIONS.TABLES_VIEW, isPublic: false },
    { pathPattern: "/staff/delivery", displayName: "Delivery", sortOrder: 80, icon: "LuTruck", permissionCode: PERMISSIONS.DELIVERY_VIEW, isPublic: false },
    { pathPattern: "/staff/customers", displayName: "Customers", sortOrder: 90, icon: "LuUsers", permissionCode: PERMISSIONS.CUSTOMERS_VIEW, isPublic: false },
    { pathPattern: "/staff/reports", displayName: "Reports", sortOrder: 100, icon: "LuChartBar", permissionCode: PERMISSIONS.REPORTS_VIEW, isPublic: false },
    { pathPattern: "/staff/settings", displayName: "Settings", sortOrder: 110, icon: "LuSettings", permissionCode: PERMISSIONS.SETTINGS_VIEW, isPublic: false },
    { pathPattern: "/admin/staff", displayName: "Staff Directory", sortOrder: 120, icon: "LuUserCheck", permissionCode: PERMISSIONS.STAFF_VIEW, isPublic: false },
    { pathPattern: "/admin/rbac", displayName: "Access Control (RBAC)", sortOrder: 130, icon: "LuShieldCheck", permissionCode: PERMISSIONS.RBAC_VIEW, isPublic: false },
    { pathPattern: "/admin/pages", displayName: "CMS Pages", sortOrder: 140, icon: "LuFileText", permissionCode: PERMISSIONS.CMS_VIEW, isPublic: false },
    { pathPattern: "/admin/pages/new", displayName: "Create CMS Page", sortOrder: 141, icon: "LuFilePlus2", permissionCode: PERMISSIONS.CMS_MANAGE, isPublic: false, showInNav: false },
    { pathPattern: "/admin/pages/[id]", displayName: "Edit CMS Page", sortOrder: 142, icon: "LuFilePen", permissionCode: PERMISSIONS.CMS_MANAGE, isPublic: false, showInNav: false },
    { pathPattern: "/admin/seo", displayName: "SEO & Meta Tags", sortOrder: 150, icon: "LuGlobe", permissionCode: PERMISSIONS.SEO_VIEW, isPublic: false },
  ];

  for (const p of initialPages) {
    const requiredPermissionId = p.permissionCode
      ? (permissionMap.get(p.permissionCode) ?? null)
      : null;
    await prisma.page.upsert({
      where: { pathPattern: p.pathPattern },
      update: {
        displayName: p.displayName,
        sortOrder: p.sortOrder,
        icon: p.icon,
        requiredPermissionId,
        isActive: true,
        isPublic: p.isPublic,
        showInNav: p.showInNav ?? true,
      },
      create: {
        pathPattern: p.pathPattern,
        displayName: p.displayName,
        sortOrder: p.sortOrder,
        icon: p.icon,
        requiredPermissionId,
        isActive: true,
        isPublic: p.isPublic,
        showInNav: p.showInNav ?? true,
      },
    });
  }

  // 7. Seed sample dining tables
  for (const tbl of [
    { tableNumber: "T-01", capacity: 2 },
    { tableNumber: "T-02", capacity: 4 },
    { tableNumber: "T-03", capacity: 4 },
    { tableNumber: "T-04", capacity: 6 },
  ]) {
    await prisma.diningTable.upsert({
      where: { tableNumber: tbl.tableNumber },
      update: {},
      create: tbl,
    });
  }

  // 8. Seed sample inventory items
  for (const item of [
    { name: "Pork Belly", sku: "ING-001", unit: "KG" as const, currentStock: 25, reorderLevel: 5 },
    { name: "Chicken Thigh", sku: "ING-002", unit: "KG" as const, currentStock: 20, reorderLevel: 5 },
    { name: "Beef Short Ribs", sku: "ING-003", unit: "KG" as const, currentStock: 12, reorderLevel: 4 },
    { name: "Jasmine Rice", sku: "ING-004", unit: "KG" as const, currentStock: 50, reorderLevel: 10 },
    { name: "Soy Sauce", sku: "ING-005", unit: "L" as const, currentStock: 15, reorderLevel: 3 },
    { name: "Calamansi Juice", sku: "ING-006", unit: "L" as const, currentStock: 6, reorderLevel: 2 },
    { name: "Cooking Oil", sku: "ING-007", unit: "L" as const, currentStock: 18, reorderLevel: 4 },
    { name: "Garlic", sku: "ING-008", unit: "KG" as const, currentStock: 3, reorderLevel: 2 },
    { name: "Egg", sku: "ING-009", unit: "PCS" as const, currentStock: 120, reorderLevel: 30 },
    { name: "Calamansi Soda Can", sku: "ING-010", unit: "PCS" as const, currentStock: 48, reorderLevel: 12 },
  ]) {
    await prisma.inventoryItem.upsert({
      where: { sku: item.sku },
      update: {},
      create: {
        name: item.name,
        sku: item.sku,
        unit: item.unit,
        currentStock: item.currentStock,
        reorderLevel: item.reorderLevel,
      },
    });
  }

  console.log(
    "Seed completed: RestaurantSettings, roles, permissions, default admin, sample menu, dining tables, and inventory items.",
  );
}

main()
  .catch((err) => {
    console.error("Seed failed:", err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
