import { z } from "zod";

const uuidSchema = z.string().uuid();

const phoneSchema = z
.string()
.trim()
.min(5)
.max(30)
.nullable();

export const profileSchema = z.object({
  id: uuidSchema,
  full_name: z.string().trim().min(2).max(150).nullable(),
  phone: phoneSchema,
  avatar_url: z.string().url().nullable(),
  created_at: z.string().datetime(),
  updated_at: z.string().datetime(),
});

export const businessSchema = z.object({
  id: uuidSchema,
  name: z.string().trim().min(2).max(200),
    legal_name: z.string().max(200).nullable(),
    registration_number: z.string().max(100).nullable(),
    tax_number: z.string().max(100).nullable(),
    base_currency: z.string().length(3),
    timezone: z.string().max(100),
    status: z.enum(["active", "inactive", "suspended", "archived"]),
    created_by: uuidSchema.nullable(),
    created_at: z.string().datetime(),
    updated_at: z.string().datetime(),
});


export const businessLocationSchema = z.object({
  id: uuidSchema,
  business_id: uuidSchema,
    name: z.string().trim().min(2).max(150),
    code: z.string().trim().min(2).max(30),
    address: z.string().max(300).nullable(),
    phone: phoneSchema,
    is_primary: z.boolean(),
    status: z.enum(["active", "inactive", "suspended", "archived"]),
    created_at: z.string().datetime(),
    updated_at: z.string().datetime(),
});

export const businessMembershipSchema = z.object({
  id: uuidSchema,
  business_id: uuidSchema,
    user_id: uuidSchema,
    status: z.enum(["active", "inactive", "suspended", "archived"]),
    joined_at: z.string().datetime(),
    created_at: z.string().datetime(),
});

export const roleSchema = z.object({
  id: uuidSchema,
  code: z.string().min(2).max(80),
  name: z.string().min(2).max(100),
  description: z.string().max(300).nullable(),
  is_system: z.boolean(),
  created_at: z.string().datetime(),
});

export const permissionSchema = z.object({
    id: uuidSchema,
    code: z.string().min(2).max(80),
    description: z.string().max(300).nullable(),
    created_at: z.string().datetime(),
});

export const membershipRoleSchema = z.object({
    membership_id: uuidSchema,
    role_id: uuidSchema,
    assigned_at: z.string().datetime(),
});

export const businessEmployeeSchema = z.object({
    profile: profileSchema,
    membership: businessMembershipSchema,
    role: roleSchema,
    permissions: z.array(z.string()),
});


// Infered TypeScript types from validation schemas.
export type ProfileInput = z.infer<typeof profileSchema>;
export type BusinessInput = z.infer<typeof businessSchema>;
export type BusinessLocationInput = z.infer<typeof businessLocationSchema>;
export type BusinessMembershipInput = z.infer<typeof businessMembershipSchema>;
export type RoleInput = z.infer<typeof roleSchema>;
export type PermissionInput = z.infer<typeof permissionSchema>;
export type MembershipRoleInput = z.infer<typeof membershipRoleSchema>;
export type BusinessEmployeeInput = z.infer<typeof businessEmployeeSchema>;


/**
 * Operational validation schemas.
 */

export const productionRecordSchema = z.object({
  business_id: uuidSchema,
  location_id: uuidSchema,
  production_date: z.string().date(),
  brick_type: z.string().trim().min(2).max(100),
  quantity_produced: z.number().int().positive(),
  quantity_rejected: z.number().int().min(0).default(0),
  notes: z.string().max(1000).nullable().optional(),
}).refine(
  (data) => data.quantity_rejected <= data.quantity_produced,
  {
    message: "Rejected quantity cannot exceed produced quantity.",
    path: ["quantity_rejected"],
  },
);

export const inventoryItemSchema = z.object({
  business_id: uuidSchema,
  location_id: uuidSchema,
  item_name: z.string().trim().min(2).max(150),
  item_code: z.string().trim().min(2).max(50),
  category: z.enum([
    "raw_material",
    "finished_product",
    "trading_goods",
    "fuel",
    "other",
  ]),
  unit: z.string().min(1).max(30),
  minimum_stock_level: z.number().min(0).default(0),
});

export const inventoryMovementSchema = z.object({
  business_id: uuidSchema,
  location_id: uuidSchema,
  item_id: uuidSchema,
  movement_type: z.enum([
    "purchase_receipt",
    "production_consumption",
    "production_output",
    "sales_issue",
    "adjustment_in",
    "adjustment_out",
    "reversal",
  ]),
  quantity: z.number().positive(),
  reference_id: uuidSchema.nullable().optional(),
  notes: z.string().max(1000).nullable().optional(),
});

export const purchaseRecordSchema = z.object({
  business_id: uuidSchema,
  location_id: uuidSchema,
  supplier_name: z.string().trim().min(2).max(150),
  purchase_date: z.string().date(),
  total_amount: z.number().min(0),
  currency: z.string().length(3).default("TZS"),
  notes: z.string().max(1000).nullable().optional(),
});

export const saleRecordSchema = z.object({
  business_id: uuidSchema,
  location_id: uuidSchema,
  customer_name: z.string().trim().min(2).max(150),
  sale_date: z.string().date(),
  total_amount: z.number().min(0),
  currency: z.string().length(3).default("TZS"),
  notes: z.string().max(1000).nullable().optional(),
});

export type ProductionRecordInput = z.infer<
  typeof productionRecordSchema
>;

export type InventoryItemInput = z.infer<
  typeof inventoryItemSchema
>;

export type InventoryMovementInput = z.infer<
  typeof inventoryMovementSchema
>;

export type PurchaseRecordInput = z.infer<
  typeof purchaseRecordSchema
>;

export type SaleRecordInput = z.infer<
  typeof saleRecordSchema
>;
