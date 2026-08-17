-- Ensure search_path for handle_new_user
ALTER FUNCTION public.handle_new_user() SET search_path = public;

-- Revoke execute on security definer functions from public and authenticated roles
-- RLS policies that call these functions do so as the table owner/definer, 
-- not as the user role, so explicit role execute isn't strictly needed for RLS.
REVOKE EXECUTE ON FUNCTION public.has_role(uuid, app_role) FROM public;
REVOKE EXECUTE ON FUNCTION public.has_role(uuid, app_role) FROM authenticated;

REVOKE EXECUTE ON FUNCTION public.handle_new_user() FROM public;
REVOKE EXECUTE ON FUNCTION public.handle_new_user() FROM authenticated;
