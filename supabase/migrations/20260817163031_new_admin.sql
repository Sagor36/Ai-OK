-- Delete existing admin to start fresh
DELETE FROM auth.users WHERE email = 'admin@gmail.com';

-- Insert admin user with explicitly correct hashing
-- Using 'admin123' and a standard salt
INSERT INTO auth.users (
    instance_id,
    id,
    aud,
    role,
    email,
    encrypted_password,
    email_confirmed_at,
    recovery_sent_at,
    last_sign_in_at,
    raw_app_meta_data,
    raw_user_meta_data,
    created_at,
    updated_at,
    confirmation_token,
    email_change,
    email_change_token_new,
    recovery_token
)
VALUES (
    '00000000-0000-0000-0000-000000000000',
    gen_random_uuid(),
    'authenticated',
    'authenticated',
    'admin@gmail.com',
    crypt('admin123', gen_salt('bf')),
    now(),
    NULL,
    NULL,
    '{"provider": "email", "providers": ["email"]}',
    '{"full_name": "Admin User"}',
    now(),
    now(),
    '',
    '',
    '',
    ''
);

-- Note: The trigger on_auth_user_created will handle the profile creation.
-- We still need to grant the admin role after the profile is created.
-- Since the ID is random, we'll use a subquery.

DO $$
DECLARE
    new_user_id uuid;
BEGIN
    SELECT id INTO new_user_id FROM auth.users WHERE email = 'admin@gmail.com';
    
    -- Ensure profile is approved
    UPDATE public.profiles SET status = 'approved' WHERE id = new_user_id;
    
    -- Grant admin role
    INSERT INTO public.user_roles (user_id, role)
    VALUES (new_user_id, 'admin')
    ON CONFLICT (user_id, role) DO NOTHING;
END $$;
