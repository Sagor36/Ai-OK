-- Fix handle_updated_at search_path
ALTER FUNCTION public.handle_updated_at() SET search_path = public;

-- Fix handle_new_user search_path and revoke public/authenticated execute
ALTER FUNCTION public.handle_new_user() SET search_path = public;
REVOKE EXECUTE ON FUNCTION public.handle_new_user() FROM PUBLIC;
REVOKE EXECUTE ON FUNCTION public.handle_new_user() FROM authenticated;

-- Revoke execute on has_role from PUBLIC (authenticated is needed as it's used in RLS)
REVOKE EXECUTE ON FUNCTION public.has_role(uuid, app_role) FROM PUBLIC;

-- Ensure RLS is enabled on user_roles (already done, but just in case)
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;
