
-- =========================================================
-- DEFAULT SYSTEM ROLES AND PERMISSIONS
-- =========================================================

-- 1. SYSTEM ROLES
INSERT INTO public.roles (code, name, description, is_system)
VALUES
(
  'administrator',
  'Administrator',
  'Full access to all business operational modules.',
  true
),
(
  'manager',
  'Manager',
  'Manages daily business operations and staff.',
  true
),
(
  'supervisor',
  'Supervisor',
  'Supervises assigned operational activities.',
  true
),
(
  'employee',
  'Employee',
  'Performs authorized day-to-day tasks.',
  true
)
ON CONFLICT (code) DO NOTHING;


-- 2. SYSTEM PERMISSIONS
INSERT INTO public.permissions (code, description)
VALUES
('business.view', 'View business information'),
('business.manage', 'Manage business information and settings'),

('locations.view', 'View business locations'),
('locations.manage', 'Manage business locations'),

('users.view', 'View employee accounts and memberships'),
('users.manage', 'Manage employee accounts and memberships'),
('roles.assign', 'Assign roles to business members'),

('production.view', 'View production records'),
('production.manage', 'Manage production operations'),

('inventory.view', 'View inventory and stock movements'),
('inventory.manage', 'Manage inventory operations'),

('sales.view', 'View sales records'),
('sales.manage', 'Manage sales operations'),

('purchases.view', 'View purchases and supplier records'),
('purchases.manage', 'Manage purchases and suppliers'),

('expenses.view', 'View expenses'),
('expenses.manage', 'Record and manage expenses'),

('finance.view', 'View financial records'),
('finance.manage', 'Manage authorized financial operations'),

('approvals.view', 'View approval requests'),
('approvals.manage', 'Review and process approval requests'),

('reports.view', 'View operational reports'),
('reports.manage', 'Manage reporting schedules'),

('audit.view', 'View business audit records')

ON CONFLICT (code) DO NOTHING;


-- 3. ADMINISTRATOR: ALL SYSTEM PERMISSIONS
INSERT INTO public.role_permissions (role_id, permission_id)
SELECT r.id, p.id
FROM public.roles r
CROSS JOIN public.permissions p
WHERE r.code = 'administrator'
ON CONFLICT DO NOTHING;


-- 4. MANAGER PERMISSIONS
INSERT INTO public.role_permissions (role_id, permission_id)
SELECT r.id, p.id
FROM public.roles r
JOIN public.permissions p
  ON p.code IN (
    'business.view',
    'locations.view',
    'users.view',
    'production.view',
    'production.manage',
    'inventory.view',
    'inventory.manage',
    'sales.view',
    'sales.manage',
    'purchases.view',
    'purchases.manage',
    'expenses.view',
    'expenses.manage',
    'finance.view',
    'approvals.view',
    'approvals.manage',
    'reports.view',
    'reports.manage'
  )
WHERE r.code = 'manager'
ON CONFLICT DO NOTHING;


-- 5. SUPERVISOR PERMISSIONS
INSERT INTO public.role_permissions (role_id, permission_id)
SELECT r.id, p.id
FROM public.roles r
JOIN public.permissions p
  ON p.code IN (
    'business.view',
    'locations.view',
    'production.view',
    'production.manage',
    'inventory.view',
    'inventory.manage',
    'sales.view',
    'purchases.view',
    'approvals.view',
    'reports.view'
  )
WHERE r.code = 'supervisor'
ON CONFLICT DO NOTHING;


-- 6. EMPLOYEE PERMISSIONS
INSERT INTO public.role_permissions (role_id, permission_id)
SELECT r.id, p.id
FROM public.roles r
JOIN public.permissions p
  ON p.code IN (
    'business.view',
    'locations.view',
    'production.view',
    'inventory.view',
    'sales.view',
    'purchases.view',
    'reports.view'
  )
WHERE r.code = 'employee'
ON CONFLICT DO NOTHING;



-- 7. AUTOMATICALLY GRANT FUTURE PERMISSIONS TO ADMINISTRATORS

CREATE OR REPLACE FUNCTION public.grant_new_permissions_to_administrator()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
BEGIN
  INSERT INTO public.role_permissions (role_id, permission_id)
  SELECT r.id, NEW.id
  FROM public.roles r
  WHERE r.code = 'administrator'
  ON CONFLICT DO NOTHING;

  RETURN NEW;
END;
$$;

CREATE TRIGGER grant_new_permissions_to_administrator
AFTER INSERT ON public.permissions
FOR EACH ROW
EXECUTE FUNCTION public.grant_new_permissions_to_administrator();
