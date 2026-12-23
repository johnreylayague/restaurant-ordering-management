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
  RBAC_USER_DEACTIVATE: "admin.rbac.user.deactivate",
  STAFF_VIEW: "admin.staff.view",
  STAFF_MANAGE: "admin.staff.manage",
  SETTINGS_VIEW: "admin.settings.view",
  SETTINGS_MANAGE: "admin.settings.manage",
  CMS_VIEW: "admin.cms.view",
  CMS_MANAGE: "admin.cms.manage",
  CMS_DELETE: "admin.cms.delete",
  SEO_VIEW: "admin.seo.view",
  SEO_SAVE: "admin.seo.save",
  SEO_RESET: "admin.seo.reset",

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
