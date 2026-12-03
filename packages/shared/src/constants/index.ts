/**
 * Global business constants.
 * Shared by web and Android applications.
 */

export const BUSINESS_DEFAULTS ={
    currency:"TZS",
    currencyLocale:"en-TZ",
    timezone:"Africa/Dar_es_Salaam",
    language:"en",
} as const;

export const BUSINESS_NAME = 
"madadi Building Materials & Manufacturing";

export const PRIMARY_LOCATION = {
    name: "Madadi Building Materials & Manufacturing",
    code: "VIKINDU",
    address: "Vikindu, Pwani, Tanzania",
} as const;

/**
 * Standard business record statuses.
 */
export const RECORD_STATUS = {
    ACTIVE: "active",
    INACTIVE: "inactive",
    SUSPENDED: "suspended",
    ARCHIVED: "archived",
} as const;

/**
 * Transaction workflow statuses.
 */
export const TRANSACTION_STATUS = {
    DRAFT: "draft",
    PENDING: "pending",
    APPROVED: "approved",
    REJECTED: "rejected",
    POSTED: "posted",
    REVERSED: "reversed",
} as const;

/**
 * Inventory movement types.
 */
export const INVENTORY_MOVEMENT_TYPE = {
    PURCHASE_RECEIPT: "purchase_receipt",
    PRODUCTION_CONSUMPTION: "production_consumption",
    SALES_ISSUE: "sales_issue",
    ADJUSTMENT_IN: "adjustment_in",
    ADJUSTMENT_OUT: "adjustment_out",
    REVERSAL: "reversal",
} as const;

/**
 * Standard measurement units.
 */
export const MEASUREMENT_UNITS = {
    PIECE:"piece",
    BAG:"bag",
    KILOGRAM:"kg",
    TONNE:"tonne",
    CUBIC_METRE:"m3",
    METRE:"metre",
    LITRE:"litre",
} as const;

/**
 * Business reporting frequencies.
 */
export const REPORTING_FREQUENCY = {
    DAILY:"daily",
    WEEKLY:"weekly",
    MONTHLY:"monthly",
    CUSTOM:"custom",
} as const;

/**
 * User roles within the business system.
 */
export const SYSTEM_ROLES = {
    ADMINISTRATOR:"administrator",
    MANAGER:"manager",
    SUPERVISOR:"supervisor",
    EMPLOYEE:"employee",
} as const;
