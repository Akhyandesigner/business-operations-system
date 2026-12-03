/***    
 *  Core shared types for Madadi Business Operations System.
 * This interfaces reflect the existing Supabase databse schema and are used to ensure type safety across the application.
 */

export type UUID = string;

export type ISODateTime = string;

/**
 * User profile information.
 * Linked to Supabase Auth through profile.id.
 */

export interface Profile {
    id:UUID;
    full_name: string | null;
    phone: string | null;
    avatar_url: string | null;
    created_at: ISODateTime;
    updated_at: ISODateTime;

}

/**
 * Business information.
 */
export interface Business {
    id: UUID;
    name: string;
    legal_name: string | null;
    registration_number: string | null;
    tax_number: string | null;
    base_currency: string | null;
    timezone: string;
    status: string;
    created_by: UUID | null;
    created_at: ISODateTime;
    updated_at: ISODateTime;
}

/**
 * Business operating location.
 */
export interface BusinessLocation {
    id: UUID;
    business_id: UUID;
    name: string;
    address: string | null;
    phone: string | null;
    code: string;
    is_primary: boolean;
    created_at: ISODateTime;
    updated_at: ISODateTime;
}

/**
 * User membership within a business.
 */
export interface BusinessMembership {
    id: UUID;
    business_id: UUID;
    user_id: UUID;
    role: string;
    status: string;
    created_at: ISODateTime;
    joined_at: ISODateTime;
}


/**
 * System or custom business roles.
 */
export interface Role {
    id: UUID;
    code: string;
    name: string;
    description: string | null;
    is_system: boolean;
    created_at: ISODateTime;
    updated_at: ISODateTime;
}

/**
 * Individual system permissions that can be assigned to roles.
 */
export interface Permission {
    id: UUID;
    code: string;
    description: string | null;
    created_at: ISODateTime;
}

/**
 * Role-to-permission relationship
 */

export interface RolePermission {
    role_id: UUID;
    permission_id: UUID;
    assigned_at: ISODateTime;
}

/**
 * Role assignment to a business member.
 */
export interface MemberRole {
    membership_id: UUID;
    role_id: UUID;
    assigned_at:ISODateTime;
}


/**
 * Combined employee view for application interfaces.
 * 
 * This is a composed application type, not a database table.
 */
export interface BusinessEmployee {
    profile: Profile;
    membership: BusinessMembership;
    roles: Role[];
    permissions: string[];
}