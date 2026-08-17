-- Delete existing admin to start fresh
DELETE FROM auth.users WHERE email = 'admin@gmail.com';

-- Insert admin user with explicitly correct hashing
INSERT INTO auth.users (
    instance_id,
    id,
    aud,
    role,
    email,
    encrypted_password,
    email_confirmed_at,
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
    'd290f1ee-6c54-4b01-90e6-d701748f0851',
    'authenticated',
    'authenticated',
    'admin@gmail.com',
    crypt('admin123', gen_salt('bf')),
    now(),
    '{"provider": "email", "providers": ["email"]}',
    '{"full_name": "Admin User"}',
    now(),
    now(),
    '',
    '',
    '',
    ''
);

-- Ensure profile is approved
INSERT INTO public.profiles (id, full_name, status)
VALUES ('d290f1ee-6c54-4b01-90e6-d701748f0851', 'Admin User', 'approved')
ON CONFLICT (id) DO UPDATE SET status = 'approved';

-- Grant admin role
INSERT INTO public.user_roles (user_id, role)
VALUES ('d290f1ee-6c54-4b01-90e6-d701748f0851', 'admin')
ON CONFLICT (user_id, role) DO NOTHING;