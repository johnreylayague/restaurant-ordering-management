export const PERMISSIONS = {
  ADMIN_ACCESS: "admin:access",
  POS_ACCESS: "pos:access",
  KDS_ACCESS: "kds:access",
  MENU_MANAGE: "menu:manage",
  ORDERS_VIEW: "orders:view",
  ORDERS_MANAGE: "orders:manage",
  PAYMENTS_MANAGE: "payments:manage",
  PAYMENTS_REFUND: "payments:refund",
  INVENTORY_VIEW: "inventory:view",
  INVENTORY_ADJUST: "inventory:adjust",
  TABLES_MANAGE: "tables:manage",
  DELIVERY_MANAGE: "delivery:manage",
  CUSTOMERS_VIEW: "customers:view",
  STAFF_MANAGE: "staff:manage",
  REPORTS_VIEW: "reports:view",
  SETTINGS_MANAGE: "settings:manage",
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

export const DEFAULT_ROLE_PERMISSIONS: Record<RoleSlug, PermissionCode[]> = {
  admin: Object.values(PERMISSIONS),
  manager: [
    PERMISSIONS.ADMIN_ACCESS,
    PERMISSIONS.POS_ACCESS,
    PERMISSIONS.KDS_ACCESS,
    PERMISSIONS.MENU_MANAGE,
    PERMISSIONS.ORDERS_VIEW,
    PERMISSIONS.ORDERS_MANAGE,
    PERMISSIONS.PAYMENTS_MANAGE,
    PERMISSIONS.PAYMENTS_REFUND,
    PERMISSIONS.INVENTORY_VIEW,
    PERMISSIONS.INVENTORY_ADJUST,
    PERMISSIONS.TABLES_MANAGE,
    PERMISSIONS.DELIVERY_MANAGE,
    PERMISSIONS.CUSTOMERS_VIEW,
    PERMISSIONS.REPORTS_VIEW,
  ],
  cashier: [
    PERMISSIONS.ADMIN_ACCESS,
    PERMISSIONS.POS_ACCESS,
    PERMISSIONS.ORDERS_VIEW,
    PERMISSIONS.ORDERS_MANAGE,
    PERMISSIONS.PAYMENTS_MANAGE,
    PERMISSIONS.TABLES_MANAGE,
    PERMISSIONS.CUSTOMERS_VIEW,
  ],
  kitchen: [PERMISSIONS.KDS_ACCESS, PERMISSIONS.ORDERS_VIEW],
  rider: [PERMISSIONS.DELIVERY_MANAGE, PERMISSIONS.ORDERS_VIEW],
  customer: [],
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
