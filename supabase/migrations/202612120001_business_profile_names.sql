
BEGIN;

CREATE OR REPLACE FUNCTION public.get_business_profile_names(
  target_business_id UUID,
  target_user_ids UUID[]
)
RETURNS TABLE (id UUID, full_name TEXT)
LANGUAGE SQL
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
  SELECT
    profile.id,
    profile.full_name
  FROM public.profiles AS profile
  WHERE target_user_ids IS NOT NULL
    AND profile.id = ANY(target_user_ids)
    AND EXISTS (
      SELECT 1
      FROM public.business_memberships AS employee_membership
      WHERE employee_membership.business_id = target_business_id
        AND employee_membership.user_id = profile.id
        AND employee_membership.status = 'active'
    )
    AND public.has_business_permission(
      target_business_id,
      'production.view'
    );
$$;

REVOKE ALL
ON FUNCTION public.get_business_profile_names(UUID, UUID[])
FROM PUBLIC, anon;

GRANT EXECUTE
ON FUNCTION public.get_business_profile_names(UUID, UUID[])
TO authenticated;

COMMIT;
