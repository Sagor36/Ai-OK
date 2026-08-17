-- Force reset admin password to 'admin123'
UPDATE auth.users 
SET encrypted_password = crypt('admin123', gen_salt('bf')),
    email_confirmed_at = now(),
    updated_at = now()
WHERE email = 'admin@gmail.com';

-- Ensure profile and role are correct
INSERT INTO public.profiles (id, full_name, status)
SELECT id, 'System Admin', 'approved' FROM auth.users WHERE email = 'admin@gmail.com'
ON CONFLICT (id) DO UPDATE SET status = 'approved';

-- Ensure admin role is granted
INSERT INTO public.user_roles (user_id, role)
SELECT id, 'admin' FROM auth.users WHERE email = 'admin@gmail.com'
ON CONFLICT (user_id, role) DO NOTHING;