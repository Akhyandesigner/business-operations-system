
-- =========================================================
-- BUSINESS OPERATIONS MANAGEMENT SYSTEM
-- Migration: Initial Business Foundation
-- =========================================================

-- 1. UPDATED_AT FUNCTION
CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;


-- 2. EMPLOYEE PROFILES
CREATE TABLE public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name TEXT,
  phone TEXT,
  avatar_url TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);


-- Automatically create a profile when an auth user registers.
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
BEGIN
  INSERT INTO public.profiles (id, full_name, phone)
  VALUES (
    NEW.id,
    NEW.raw_user_meta_data ->> 'full_name',
    NEW.phone
  )
  ON CONFLICT (id) DO NOTHING;

  RETURN NEW;
END;
$$;

CREATE TRIGGER on_auth_user_created
AFTER INSERT ON auth.users
FOR EACH ROW
EXECUTE FUNCTION public.handle_new_user();


-- 3. BUSINESSES
CREATE TABLE public.businesses (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  legal_name TEXT,
  registration_number TEXT,
  tax_number TEXT,
  base_currency CHAR(3) NOT NULL DEFAULT 'TZS',
  timezone TEXT NOT NULL DEFAULT 'Africa/Dar_es_Salaam',
  status TEXT NOT NULL DEFAULT 'active'
    CHECK (status IN ('active', 'suspended')),
  created_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);


-- 4. BUSINESS LOCATIONS
CREATE TABLE public.locations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  business_id UUID NOT NULL
    REFERENCES public.businesses(id) ON DELETE RESTRICT,
  name TEXT NOT NULL,
  code TEXT NOT NULL,
  address TEXT,
  phone TEXT,
  is_primary BOOLEAN NOT NULL DEFAULT false,
  status TEXT NOT NULL DEFAULT 'active'
    CHECK (status IN ('active', 'inactive')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),

  CONSTRAINT locations_business_code_unique
    UNIQUE (business_id, code)
);


-- Only one primary location per business.
CREATE UNIQUE INDEX one_primary_location_per_business
ON public.locations (business_id)
WHERE is_primary = true;


-- 5. BUSINESS MEMBERSHIPS
CREATE TABLE public.business_memberships (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  business_id UUID NOT NULL
    REFERENCES public.businesses(id) ON DELETE RESTRICT,
  user_id UUID NOT NULL
    REFERENCES auth.users(id) ON DELETE CASCADE,
  status TEXT NOT NULL DEFAULT 'active'
    CHECK (status IN ('active', 'inactive', 'suspended')),
  joined_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),

  CONSTRAINT unique_business_membership
    UNIQUE (business_id, user_id)
);


-- 6. ROLES
CREATE TABLE public.roles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  code TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  description TEXT,
  is_system BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);


-- 7. PERMISSIONS
CREATE TABLE public.permissions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  code TEXT NOT NULL UNIQUE,
  description TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);


-- 8. ROLE PERMISSIONS
CREATE TABLE public.role_permissions (
  role_id UUID NOT NULL
    REFERENCES public.roles(id) ON DELETE CASCADE,
  permission_id UUID NOT NULL
    REFERENCES public.permissions(id) ON DELETE CASCADE,
  PRIMARY KEY (role_id, permission_id)
);


-- 9. ASSIGN ROLES TO BUSINESS MEMBERSHIPS
CREATE TABLE public.membership_roles (
  membership_id UUID NOT NULL
    REFERENCES public.business_memberships(id) ON DELETE CASCADE,
  role_id UUID NOT NULL
    REFERENCES public.roles(id) ON DELETE RESTRICT,
  assigned_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  PRIMARY KEY (membership_id, role_id)
);


-- 10. INDEXES
CREATE INDEX idx_locations_business
ON public.locations (business_id);

CREATE INDEX idx_memberships_user
ON public.business_memberships (user_id);

CREATE INDEX idx_memberships_business
ON public.business_memberships (business_id);

CREATE INDEX idx_membership_roles_role
ON public.membership_roles (role_id);


-- 11. AUTOMATIC UPDATED_AT TRIGGERS
CREATE TRIGGER profiles_updated_at
BEFORE UPDATE ON public.profiles
FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

CREATE TRIGGER businesses_updated_at
BEFORE UPDATE ON public.businesses
FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

CREATE TRIGGER locations_updated_at
BEFORE UPDATE ON public.locations
FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();


-- 12. SECURITY HELPER FUNCTIONS

CREATE OR REPLACE FUNCTION public.has_business_access(
  target_business_id UUID
)
RETURNS BOOLEAN
LANGUAGE SQL
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.business_memberships m
    WHERE m.business_id = target_business_id
      AND m.user_id = (SELECT auth.uid())
      AND m.status = 'active'
  );
$$;


CREATE OR REPLACE FUNCTION public.has_business_permission(
  target_business_id UUID,
  required_permission TEXT
)
RETURNS BOOLEAN
LANGUAGE SQL
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.business_memberships m
    JOIN public.membership_roles mr
      ON mr.membership_id = m.id
    JOIN public.role_permissions rp
      ON rp.role_id = mr.role_id
    JOIN public.permissions p
      ON p.id = rp.permission_id
    WHERE m.business_id = target_business_id
      AND m.user_id = (SELECT auth.uid())
      AND m.status = 'active'
      AND p.code = required_permission
  );
$$;



REVOKE ALL ON FUNCTION public.has_business_access(UUID)
FROM PUBLIC, anon;

REVOKE ALL ON FUNCTION public.has_business_permission(UUID, TEXT)
FROM PUBLIC, anon;

GRANT EXECUTE ON FUNCTION public.has_business_access(UUID)
TO authenticated;

GRANT EXECUTE ON FUNCTION public.has_business_permission(UUID, TEXT)
TO authenticated;



-- 13. ENABLE ROW LEVEL SECURITY
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.businesses ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.locations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.business_memberships ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.roles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.permissions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.role_permissions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.membership_roles ENABLE ROW LEVEL SECURITY;


-- 14. PROFILE POLICIES
CREATE POLICY "Users can view their own profile"
ON public.profiles
FOR SELECT TO authenticated
USING ((SELECT auth.uid()) = id);

CREATE POLICY "Users can update their own profile"
ON public.profiles
FOR UPDATE TO authenticated
USING ((SELECT auth.uid()) = id)
WITH CHECK ((SELECT auth.uid()) = id);


-- 15. BUSINESS POLICIES
CREATE POLICY "Members can view their businesses"
ON public.businesses
FOR SELECT TO authenticated
USING (public.has_business_access(id));


-- 16. LOCATION POLICIES
CREATE POLICY "Members can view their business locations"
ON public.locations
FOR SELECT TO authenticated
USING (public.has_business_access(business_id));


-- 17. MEMBERSHIP POLICIES
CREATE POLICY "Users can view relevant memberships"
ON public.business_memberships
FOR SELECT TO authenticated
USING (
  user_id = (SELECT auth.uid())
  OR public.has_business_permission(business_id, 'users.view')
);


-- 18. ROLE ASSIGNMENT POLICIES
CREATE POLICY "Members can view relevant role assignments"
ON public.membership_roles
FOR SELECT TO authenticated
USING (
  EXISTS (
    SELECT 1
    FROM public.business_memberships m
    WHERE m.id = membership_id
      AND (
        m.user_id = (SELECT auth.uid())
        OR public.has_business_permission(m.business_id, 'users.view')
      )
  )
);


-- 19. REFERENCE DATA POLICIES
CREATE POLICY "Authenticated users can view roles"
ON public.roles
FOR SELECT TO authenticated
USING (true);

CREATE POLICY "Authenticated users can view permissions"
ON public.permissions
FOR SELECT TO authenticated
USING (true);

CREATE POLICY "Authenticated users can view role permissions"
ON public.role_permissions
FOR SELECT TO authenticated
USING (true);
