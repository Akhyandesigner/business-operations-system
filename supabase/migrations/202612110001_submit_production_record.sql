
-- ============================================================
-- MADADI BUILDING MATERIALS & MANUFACTURING
-- ATOMIC PRODUCTION SUBMISSION
-- ============================================================

CREATE OR REPLACE FUNCTION public.submit_production_record(
    target_business_id UUID,
    target_location_id UUID,
    target_production_date DATE,
    target_shift_label TEXT,
    target_total_bricks INTEGER,
    target_rejected_bricks INTEGER,
    target_notes TEXT,
    target_material_usage JSONB
)
RETURNS UUID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $function$
DECLARE
    v_user_id UUID;
    v_record_id UUID;
    v_material_count INTEGER;
BEGIN
    -- 1. Authenticate the submitting user.
    v_user_id := (SELECT auth.uid());

    IF v_user_id IS NULL THEN
        RAISE EXCEPTION 'Authentication required.';
    END IF;

    -- 2. Validate business membership.
    IF NOT public.has_business_access(target_business_id) THEN
        RAISE EXCEPTION 'You do not have access to this business.';
    END IF;

    -- 3. Validate submission permission.
    IF NOT (
        public.has_business_permission(
            target_business_id,
            'production.submit'
        )
        OR
        public.has_business_permission(
            target_business_id,
            'production.manage'
        )
    ) THEN
        RAISE EXCEPTION 'You do not have permission to submit production.';
    END IF;

    -- 4. Validate the production location.
    IF NOT EXISTS (
        SELECT 1
        FROM public.locations l
        WHERE l.id = target_location_id
          AND l.business_id = target_business_id
          AND l.status = 'active'
    ) THEN
        RAISE EXCEPTION 'Invalid or inactive production location.';
    END IF;

    -- 5. Validate brick quantities.
    IF target_production_date IS NULL THEN
        RAISE EXCEPTION 'Production date is required.';
    END IF;

    IF target_total_bricks IS NULL OR target_total_bricks <= 0 THEN
        RAISE EXCEPTION 'Total bricks must be greater than zero.';
    END IF;

    IF target_rejected_bricks IS NULL
       OR target_rejected_bricks < 0
       OR target_rejected_bricks > target_total_bricks THEN
        RAISE EXCEPTION 'Rejected brick quantity is invalid.';
    END IF;

    -- 6. Validate material usage.
    IF target_material_usage IS NULL
       OR jsonb_typeof(target_material_usage) <> 'array'
       OR jsonb_array_length(target_material_usage) <> 3 THEN
        RAISE EXCEPTION
            'Provide cement, sand and water usage for this batch.';
    END IF;

    IF EXISTS (
        SELECT 1
        FROM jsonb_to_recordset(target_material_usage)
        AS m(
            material TEXT,
            quantity NUMERIC,
            unit TEXT
        )
        WHERE m.material IS NULL
           OR m.material NOT IN ('cement', 'sand', 'water')
           OR m.quantity IS NULL
           OR m.quantity <= 0
           OR m.unit IS NULL
           OR length(btrim(m.unit)) = 0
           OR length(btrim(m.unit)) > 30
    ) THEN
        RAISE EXCEPTION 'Invalid material usage details.';
    END IF;

    SELECT COUNT(DISTINCT m.material)
    INTO v_material_count
    FROM jsonb_to_recordset(target_material_usage)
    AS m(
        material TEXT,
        quantity NUMERIC,
        unit TEXT
    );

    IF v_material_count <> 3 THEN
        RAISE EXCEPTION
            'Each material must be supplied exactly once.';
    END IF;

    -- 7. Create the production record.
    INSERT INTO public.production_records (
        business_id,
        location_id,
        product_code,
        production_date,
        shift_label,
        total_bricks,
        rejected_bricks,
        status,
        notes,
        submitted_by
    )
    VALUES (
        target_business_id,
        target_location_id,
        'solid_brick_5_in',
        target_production_date,
        NULLIF(btrim(target_shift_label), ''),
        target_total_bricks,
        target_rejected_bricks,
        'submitted',
        NULLIF(btrim(target_notes), ''),
        v_user_id
    )
    RETURNING id INTO v_record_id;

    -- 8. Insert all three material usage entries.
    INSERT INTO public.production_material_usage (
        business_id,
        production_record_id,
        material,
        quantity,
        unit,
        recorded_by
    )
    SELECT
        target_business_id,
        v_record_id,
        m.material,
        m.quantity,
        btrim(m.unit),
        v_user_id
    FROM jsonb_to_recordset(target_material_usage)
    AS m(
        material TEXT,
        quantity NUMERIC,
        unit TEXT
    );

    -- 9. Return the new production record ID.
    RETURN v_record_id;
END;
$function$;

-- ============================================================
-- FUNCTION EXECUTION SECURITY
-- ============================================================

REVOKE ALL
ON FUNCTION public.submit_production_record(
    UUID, UUID, DATE, TEXT, INTEGER, INTEGER, TEXT, JSONB
)
FROM PUBLIC, anon;

GRANT EXECUTE
ON FUNCTION public.submit_production_record(
    UUID, UUID, DATE, TEXT, INTEGER, INTEGER, TEXT, JSONB
)
TO authenticated;
