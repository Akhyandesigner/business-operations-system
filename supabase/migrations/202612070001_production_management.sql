
-- =========================================================
-- MADADI BUSINESS OPERATIONS MANAGEMENT SYSTEM
-- Migration: Production Management
-- =========================================================

BEGIN;

-- ---------------------------------------------------------
-- 1. EMPLOYEE PRODUCTION SUBMISSION PERMISSION
-- ---------------------------------------------------------

INSERT INTO public.permissions (code, description)
VALUES (
  'production.submit',
  'Create and submit production records'
)
ON CONFLICT (code) DO NOTHING;

INSERT INTO public.role_permissions (role_id, permission_id)
SELECT r.id, p.id
FROM public.roles r
CROSS JOIN public.permissions p
WHERE r.code = 'employee'
  AND p.code = 'production.submit'
ON CONFLICT DO NOTHING;


-- ---------------------------------------------------------
-- 2. BUSINESS-LOCATION RELATIONSHIP
-- ---------------------------------------------------------

ALTER TABLE public.locations
ADD CONSTRAINT locations_business_id_id_unique
UNIQUE (business_id, id);


-- ---------------------------------------------------------
-- 3. PRODUCTION RECORDS
-- ---------------------------------------------------------

CREATE TABLE public.production_records (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

  business_id UUID NOT NULL
    REFERENCES public.businesses(id) ON DELETE RESTRICT,

  location_id UUID NOT NULL,

  product_code TEXT NOT NULL DEFAULT 'solid_brick_5_in'
    CHECK (product_code = 'solid_brick_5_in'),

  production_date DATE NOT NULL DEFAULT CURRENT_DATE,

  shift_label TEXT,

  total_bricks INTEGER NOT NULL
    CHECK (total_bricks > 0),

  rejected_bricks INTEGER NOT NULL DEFAULT 0
    CHECK (rejected_bricks >= 0),

  good_bricks INTEGER GENERATED ALWAYS AS (
    total_bricks - rejected_bricks
  ) STORED,

  status TEXT NOT NULL DEFAULT 'submitted'
    CHECK (
      status IN ('submitted', 'approved', 'rejected', 'posted')
    ),

  notes TEXT,

  submitted_by UUID NOT NULL
    REFERENCES auth.users(id) ON DELETE RESTRICT,

  submitted_at TIMESTAMPTZ NOT NULL DEFAULT now(),

  reviewed_by UUID
    REFERENCES auth.users(id) ON DELETE RESTRICT,

  reviewed_at TIMESTAMPTZ,

  review_notes TEXT,

  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),

  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),

  CONSTRAINT production_rejected_not_above_total
    CHECK (rejected_bricks <= total_bricks),

  CONSTRAINT production_review_fields_consistent
    CHECK (
      (
        status IN ('approved', 'rejected', 'posted')
        AND reviewed_by IS NOT NULL
        AND reviewed_at IS NOT NULL
      )
      OR
      (
        status = 'submitted'
        AND reviewed_by IS NULL
        AND reviewed_at IS NULL
      )
    ),

  CONSTRAINT production_business_location_fk
    FOREIGN KEY (business_id, location_id)
    REFERENCES public.locations (business_id, id)
    ON DELETE RESTRICT,

  CONSTRAINT production_business_record_unique
    UNIQUE (business_id, id)
);


-- ---------------------------------------------------------
-- 4. PRODUCTION MATERIAL CONSUMPTION
-- ---------------------------------------------------------

CREATE TABLE public.production_material_usage (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

  business_id UUID NOT NULL,

  production_record_id UUID NOT NULL,

  material TEXT NOT NULL
    CHECK (material IN ('cement', 'sand', 'water')),

  quantity NUMERIC(14,3) NOT NULL
    CHECK (quantity > 0),

  unit TEXT NOT NULL
    CHECK (length(trim(unit)) BETWEEN 1 AND 30),

  recorded_by UUID NOT NULL
    REFERENCES auth.users(id) ON DELETE RESTRICT,

  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),

  CONSTRAINT production_material_record_fk
    FOREIGN KEY (business_id, production_record_id)
    REFERENCES public.production_records (business_id, id)
    ON DELETE RESTRICT
);


-- ---------------------------------------------------------
-- 5. CONFIGURABLE PRODUCTION STANDARDS
-- ---------------------------------------------------------

CREATE TABLE public.production_standards (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

  business_id UUID NOT NULL
    REFERENCES public.businesses(id) ON DELETE RESTRICT,

  product_code TEXT NOT NULL DEFAULT 'solid_brick_5_in'
    CHECK (product_code = 'solid_brick_5_in'),

  brick_thickness_inches NUMERIC(4,2) NOT NULL DEFAULT 5
    CHECK (brick_thickness_inches = 5),

  target_bricks_per_50kg_cement_bag NUMERIC(10,2)
    CHECK (
      target_bricks_per_50kg_cement_bag IS NULL
      OR target_bricks_per_50kg_cement_bag > 0
    ),

  status TEXT NOT NULL DEFAULT 'draft'
    CHECK (status IN ('draft', 'active', 'retired')),

  effective_from DATE,

  created_by UUID
    REFERENCES auth.users(id) ON DELETE SET NULL,

  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),

  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);


-- ---------------------------------------------------------
-- 6. INDEXES
-- ---------------------------------------------------------

CREATE INDEX idx_production_business_date
ON public.production_records (business_id, production_date DESC);

CREATE INDEX idx_production_location_date
ON public.production_records (location_id, production_date DESC);

CREATE INDEX idx_production_status
ON public.production_records (business_id, status);

CREATE INDEX idx_production_submitted_by
ON public.production_records (submitted_by);

CREATE INDEX idx_production_material_record
ON public.production_material_usage (production_record_id);

CREATE INDEX idx_production_standards_business
ON public.production_standards (business_id, status);


-- ---------------------------------------------------------
-- 7. UPDATED_AT TRIGGERS
-- ---------------------------------------------------------

CREATE TRIGGER production_records_updated_at
BEFORE UPDATE ON public.production_records
FOR EACH ROW
EXECUTE FUNCTION public.set_updated_at();

CREATE TRIGGER production_standards_updated_at
BEFORE UPDATE ON public.production_standards
FOR EACH ROW
EXECUTE FUNCTION public.set_updated_at();


-- ---------------------------------------------------------
-- 8. ENABLE ROW LEVEL SECURITY
-- ---------------------------------------------------------

ALTER TABLE public.production_records ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.production_material_usage ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.production_standards ENABLE ROW LEVEL SECURITY;


-- ---------------------------------------------------------
-- 9. PRODUCTION RECORD POLICIES
-- ---------------------------------------------------------

CREATE POLICY "Authorized members can view production"
ON public.production_records
FOR SELECT
TO authenticated
USING (
  public.has_business_permission(
    business_id,
    'production.view'
  )
);

CREATE POLICY "Authorized members can submit production"
ON public.production_records
FOR INSERT
TO authenticated
WITH CHECK (
  submitted_by = (SELECT auth.uid())
  AND status = 'submitted'
  AND reviewed_by IS NULL
  AND reviewed_at IS NULL
  AND public.has_business_access(business_id)
  AND (
    public.has_business_permission(
      business_id,
      'production.submit'
    )
    OR
    public.has_business_permission(
      business_id,
      'production.manage'
    )
  )
);


-- ---------------------------------------------------------
-- 10. MATERIAL USAGE POLICIES
-- ---------------------------------------------------------

CREATE POLICY "Authorized members can view material usage"
ON public.production_material_usage
FOR SELECT
TO authenticated
USING (
  public.has_business_permission(
    business_id,
    'production.view'
  )
);

CREATE POLICY "Submitters can record material usage"
ON public.production_material_usage
FOR INSERT
TO authenticated
WITH CHECK (
  recorded_by = (SELECT auth.uid())
  AND (
    public.has_business_permission(
      business_id,
      'production.submit'
    )
    OR
    public.has_business_permission(
      business_id,
      'production.manage'
    )
  )
  AND EXISTS (
    SELECT 1
    FROM public.production_records pr
    WHERE pr.id = production_record_id
      AND pr.business_id = production_material_usage.business_id
      AND pr.submitted_by = (SELECT auth.uid())
      AND pr.status = 'submitted'
  )
);


-- ---------------------------------------------------------
-- 11. PRODUCTION STANDARD POLICIES
-- ---------------------------------------------------------

CREATE POLICY "Authorized members can view production standards"
ON public.production_standards
FOR SELECT
TO authenticated
USING (
  public.has_business_permission(
    business_id,
    'production.view'
  )
);

CREATE POLICY "Managers can create production standards"
ON public.production_standards
FOR INSERT
TO authenticated
WITH CHECK (
  public.has_business_permission(
    business_id,
    'production.manage'
  )
  AND (
    created_by IS NULL
    OR created_by = (SELECT auth.uid())
  )
);

CREATE POLICY "Managers can update production standards"
ON public.production_standards
FOR UPDATE
TO authenticated
USING (
  public.has_business_permission(
    business_id,
    'production.manage'
  )
)
WITH CHECK (
  public.has_business_permission(
    business_id,
    'production.manage'
  )
);


-- ---------------------------------------------------------
-- 12. APPROVAL FUNCTION
-- ---------------------------------------------------------

CREATE OR REPLACE FUNCTION public.review_production_record(
  target_record_id UUID,
  decision TEXT,
  review_note TEXT DEFAULT NULL
)
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  target_business_id UUID;
  current_status TEXT;
BEGIN

  IF (SELECT auth.uid()) IS NULL THEN
    RAISE EXCEPTION 'Authentication required';
  END IF;

  IF decision IS NULL
     OR decision NOT IN ('approved', 'rejected') THEN
    RAISE EXCEPTION 'Invalid production decision';
  END IF;

  SELECT business_id, status
  INTO target_business_id, current_status
  FROM public.production_records
  WHERE id = target_record_id
  FOR UPDATE;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Production record not found';
  END IF;

  IF NOT public.has_business_permission(
    target_business_id,
    'approvals.manage'
  ) THEN
    RAISE EXCEPTION 'You are not authorized to review production';
  END IF;

  IF current_status <> 'submitted' THEN
    RAISE EXCEPTION 'Only submitted records can be reviewed';
  END IF;

  UPDATE public.production_records
  SET
    status = decision,
    reviewed_by = (SELECT auth.uid()),
    reviewed_at = now(),
    review_notes = review_note
  WHERE id = target_record_id;

END;
$$;


-- ---------------------------------------------------------
-- 13. DATABASE PRIVILEGES
-- ---------------------------------------------------------

-- Remove default or inherited table privileges first.
REVOKE ALL ON public.production_records
FROM PUBLIC, anon, authenticated;

REVOKE ALL ON public.production_material_usage
FROM PUBLIC, anon, authenticated;

REVOKE ALL ON public.production_standards
FROM PUBLIC, anon, authenticated;


-- PRODUCTION RECORDS
GRANT SELECT
ON public.production_records
TO authenticated;

GRANT INSERT (
  business_id,
  location_id,
  production_date,
  shift_label,
  total_bricks,
  rejected_bricks,
  notes,
  submitted_by
)
ON public.production_records
TO authenticated;


-- MATERIAL USAGE
GRANT SELECT
ON public.production_material_usage
TO authenticated;

GRANT INSERT (
  business_id,
  production_record_id,
  material,
  quantity,
  unit,
  recorded_by
)
ON public.production_material_usage
TO authenticated;


-- PRODUCTION STANDARDS
GRANT SELECT
ON public.production_standards
TO authenticated;

GRANT INSERT (
  business_id,
  target_bricks_per_50kg_cement_bag,
  status,
  effective_from,
  created_by
)
ON public.production_standards
TO authenticated;

GRANT UPDATE (
  target_bricks_per_50kg_cement_bag,
  status,
  effective_from
)
ON public.production_standards
TO authenticated;


-- APPROVAL FUNCTION
REVOKE ALL
ON FUNCTION public.review_production_record(UUID, TEXT, TEXT)
FROM PUBLIC, anon;

GRANT EXECUTE
ON FUNCTION public.review_production_record(UUID, TEXT, TEXT)
TO authenticated;

-- ---------------------------------------------------------
-- 14. COMMIT MIGRATION
-- ---------------------------------------------------------

COMMIT;


-- ---------------------------------------------------------
-- 15. VERIFY MIGRATION
-- ---------------------------------------------------------

SELECT
  'production_records' AS item,
  to_regclass('public.production_records')::text AS result

UNION ALL

SELECT
  'production_material_usage',
  to_regclass('public.production_material_usage')::text

UNION ALL

SELECT
  'production_standards',
  to_regclass('public.production_standards')::text

UNION ALL

SELECT
  'approval_function',
  to_regprocedure(
    'public.review_production_record(uuid,text,text)'
  )::text

UNION ALL

SELECT
  'production.submit permission',
  (
    SELECT code
    FROM public.permissions
    WHERE code = 'production.submit'
    LIMIT 1
  );