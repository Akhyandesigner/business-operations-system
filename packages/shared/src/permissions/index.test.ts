
import { describe, expect, it } from "vitest";
import {
  hasPermission,
  hasAnyPermission,
  hasAllPermissions,
  PERMISSIONS,
} from "./index";

describe("Permission utilities", () => {
  const userPermissions = [
    PERMISSIONS.PRODUCTION_VIEW,
    PERMISSIONS.INVENTORY_VIEW,
    PERMISSIONS.SALES_MANAGE,
  ];

  it("checks whether a user has a permission", () => {
    expect(
      hasPermission(userPermissions, PERMISSIONS.PRODUCTION_VIEW),
    ).toBe(true);

    expect(
      hasPermission(userPermissions, PERMISSIONS.FINANCE_MANAGE),
    ).toBe(false);
  });

  it("checks whether a user has at least one required permission", () => {
    expect(
      hasAnyPermission(userPermissions, [
        PERMISSIONS.FINANCE_VIEW,
        PERMISSIONS.SALES_MANAGE,
      ]),
    ).toBe(true);

    expect(
      hasAnyPermission(userPermissions, [
        PERMISSIONS.FINANCE_VIEW,
        PERMISSIONS.USERS_MANAGE,
      ]),
    ).toBe(false);
  });

  it("checks whether a user has all required permissions", () => {
    expect(
      hasAllPermissions(userPermissions, [
        PERMISSIONS.PRODUCTION_VIEW,
        PERMISSIONS.SALES_MANAGE,
      ]),
    ).toBe(true);

    expect(
      hasAllPermissions(userPermissions, [
        PERMISSIONS.PRODUCTION_VIEW,
        PERMISSIONS.FINANCE_MANAGE,
      ]),
    ).toBe(false);
  });

  it("allows an empty required-permissions list", () => {
    expect(hasAllPermissions(userPermissions, [])).toBe(true);
    expect(hasAnyPermission(userPermissions, [])).toBe(false);
  });
});
