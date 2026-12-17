export const PERMISSIONS = {
  // Portal Access Permissions
  CUSTOMER_ACCESS: "portal.customer.access",
  ADMIN_ACCESS: "portal.admin.access",
  STAFF_ACCESS: "portal.staff.access",

  // Admin Permissions
  RBAC_VIEW: "admin.rbac.view",
  RBAC_CREATE: "admin.rbac.create",
  RBAC_UPDATE: "admin.rbac.update",
  RBAC_DELETE: "admin.rbac.delete",
  STAFF_VIEW: "admin.staff.view",
  STAFF_MANAGE: "admin.staff.manage",
  SETTINGS_VIEW: "admin.settings.view",
  SETTINGS_MANAGE: "admin.settings.manage",
  CMS_VIEW: "admin.cms.view",
  CMS_MANAGE: "admin.cms.manage",
  CMS_DELETE: "admin.cms.delete",

  // Staff Permissions
  STAFF_DASHBOARD_VIEW: "staff.dashboard.view",
  POS_VIEW: "staff.pos.view",
  KDS_VIEW: "staff.kds.view",
  MENU_VIEW: "staff.menu.view",
  MENU_MANAGE: "staff.menu.manage",
  ORDERS_VIEW: "staff.orders.view",
  ORDERS_MANAGE: "staff.orders.manage",
  PAYMENTS_MANAGE: "staff.payments.manage",
  PAYMENTS_REFUND: "staff.payments.refund",
  INVENTORY_VIEW: "staff.inventory.view",
  INVENTORY_ADJUST: "staff.inventory.adjust",
  TABLES_VIEW: "staff.tables.view",
  TABLES_MANAGE: "staff.tables.manage",
  DELIVERY_VIEW: "staff.delivery.view",
  DELIVERY_MANAGE: "staff.delivery.manage",
  CUSTOMERS_VIEW: "staff.customers.view",
  REPORTS_VIEW: "staff.reports.view",

  // Customer Permissions
  CUSTOMER_PROFILE_VIEW: "customer.profile.view",
  CUSTOMER_ORDERS_VIEW: "customer.orders.view",
} as const;

export type PermissionCode = (typeof PERMISSIONS)[keyof typeof PERMISSIONS];

export const ROLE_SLUGS = {
  ADMIN: "admin",
  MANAGER: "manager",
  CASHIER: "cashier",
  KITCHEN: "kitchen",
  RIDER: "rider",
  CUSTOMER: "customer",
} as const;

export type RoleSlug = (typeof ROLE_SLUGS)[keyof typeof ROLE_SLUGS];

export const SYSTEM_ROLE_SLUGS: ReadonlySet<string> = new Set<string>(
  Object.values(ROLE_SLUGS),
);

export const CORE_SYSTEM_PERMISSIONS: ReadonlySet<string> = new Set<string>([
  PERMISSIONS.ADMIN_ACCESS,
  PERMISSIONS.RBAC_VIEW,
  PERMISSIONS.RBAC_CREATE,
  PERMISSIONS.RBAC_UPDATE,
  PERMISSIONS.RBAC_DELETE,
]);

export const CODEBASE_PERMISSIONS: ReadonlySet<string> = new Set<string>(
  Object.values(PERMISSIONS),
);

export const PERMISSION_DESCRIPTIONS: Record<PermissionCode, string> = {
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

export interface PermissionScopeGroup {
  id: "portal" | "admin" | "staff" | "customer";
  label: string;
  description: string;
}

export const PERMISSION_SCOPE_GROUPS: readonly PermissionScopeGroup[] = [
  {
    id: "portal",
    label: "Portal",
    description: "Sign-in access to Customer, Admin, and Staff portals",
  },
  {
    id: "admin",
    label: "Admin",
    description: "RBAC, staff accounts, and restaurant-wide settings",
  },
  {
    id: "staff",
    label: "Staff",
    description: "Daily restaurant operations, POS, KDS, menu, orders, and reports",
  },
  {
    id: "customer",
    label: "Customer",
    description: "Customer-facing account and ordering actions",
  },
] as const;

export const DEFAULT_ROLE_PERMISSIONS: Record<RoleSlug, PermissionCode[]> = {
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

export function hasPermission(
  userPermissions: ReadonlySet<string> | readonly string[],
  required: PermissionCode,
): boolean {
  if (Array.isArray(userPermissions)) {
    return userPermissions.includes(required);
  }
  return (userPermissions as ReadonlySet<string>).has(required);
}

export function hasAnyPermission(
  userPermissions: ReadonlySet<string> | readonly string[],
  required: readonly PermissionCode[],
): boolean {
  return required.some((code) => hasPermission(userPermissions, code));
}
