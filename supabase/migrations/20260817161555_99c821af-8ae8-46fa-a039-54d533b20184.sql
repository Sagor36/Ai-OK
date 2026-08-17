-- Fix has_role search_path
ALTER FUNCTION public.has_role(uuid, app_role) SET search_path = public;

-- Revoke EXECUTE on handle_new_user from PUBLIC and authenticated (redundant but thorough)
REVOKE EXECUTE ON FUNCTION public.handle_new_user() FROM PUBLIC;
REVOKE EXECUTE ON FUNCTION public.handle_new_user() FROM authenticated;

-- Ensure user_roles has a policy (even if it's just for admins)
DO $$ BEGIN
    CREATE POLICY "Users can view their own roles"
    ON public.user_roles FOR SELECT
    TO authenticated
    USING (auth.uid() = user_id);
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;
