UPDATE auth.users 
SET encrypted_password = crypt('admin123', gen_salt('bf', 10)),
    email_confirmed_at = now()
WHERE email = 'admin@gmail.com';