
export const PERMISSIONS = {
  BUSINESS_VIEW: "business.view",
  BUSINESS_MANAGE: "business.manage",
  LOCATIONS_VIEW: "locations.view",
  LOCATIONS_MANAGE: "locations.manage",
  USERS_VIEW: "users.view",
  USERS_MANAGE: "users.manage",
  ROLES_ASSIGN: "roles.assign",
  PRODUCTION_VIEW: "production.view",
  PRODUCTION_MANAGE: "production.manage",
  INVENTORY_VIEW: "inventory.view",
  INVENTORY_MANAGE: "inventory.manage",
  SALES_VIEW: "sales.view",
  SALES_MANAGE: "sales.manage",
  PURCHASES_VIEW: "purchases.view",
  PURCHASES_MANAGE: "purchases.manage",
  EXPENSES_VIEW: "expenses.view",
  EXPENSES_MANAGE: "expenses.manage",
  FINANCE_VIEW: "finance.view",
  FINANCE_MANAGE: "finance.manage",
  APPROVALS_VIEW: "approvals.view",
  APPROVALS_MANAGE: "approvals.manage",
  REPORTS_VIEW: "reports.view",
  REPORTS_MANAGE: "reports.manage",
  AUDIT_VIEW: "audit.view",
} as const;

export type PermissionCode =
  (typeof PERMISSIONS)[keyof typeof PERMISSIONS];

export function hasPermission(
  userPermissions: readonly string[],
  requiredPermission: PermissionCode,
): boolean {
  return userPermissions.includes(requiredPermission);
}

export function hasAnyPermission(
  userPermissions: readonly string[],
  requiredPermissions: readonly PermissionCode[],
): boolean {
  return requiredPermissions.some((permission) =>
    userPermissions.includes(permission),
  );
}

export function hasAllPermissions(
  userPermissions: readonly string[],
  requiredPermissions: readonly PermissionCode[],
): boolean {
  return requiredPermissions.every((permission) =>
    userPermissions.includes(permission),
  );
}
