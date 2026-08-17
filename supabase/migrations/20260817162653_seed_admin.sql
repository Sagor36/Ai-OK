-- Seed admin user (password is 'admin123')
INSERT INTO auth.users (id, email, encrypted_password, email_confirmed_at, raw_app_meta_data, raw_user_meta_data, created_at, updated_at, role, confirmation_token, recovery_token, email_change_token_new, email_change_confirm_status)
VALUES (
    'd290f1ee-6c54-4b01-90e6-d701748f0851',
    'admin@gmail.com',
    crypt('admin123', gen_salt('bf')),
    now(),
    '{"provider":"email","providers":["email"]}',
    '{"full_name":"System Admin"}',
    now(),
    now(),
    'authenticated',
    '',
    '',
    '',
    0
) ON CONFLICT (id) DO NOTHING;

-- Ensure profile exists and is approved
INSERT INTO public.profiles (id, full_name, status)
VALUES ('d290f1ee-6c54-4b01-90e6-d701748f0851', 'System Admin', 'approved')
ON CONFLICT (id) DO UPDATE SET status = 'approved';

-- Grant admin role
INSERT INTO public.user_roles (user_id, role)
VALUES ('d290f1ee-6c54-4b01-90e6-d701748f0851', 'admin')
ON CONFLICT (user_id, role) DO NOTHING;
