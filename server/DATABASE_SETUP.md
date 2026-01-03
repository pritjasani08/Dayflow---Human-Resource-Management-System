# Database Setup Instructions

## Step 1: Create Database

```sql
CREATE DATABASE main_1;
```

## Step 2: Run Migration

Run the SQL script from `migrations/create_tables.sql` in your PostgreSQL client:

```bash
psql -U postgres -d main_1 -f migrations/create_tables.sql
```

Or copy and paste the SQL into pgAdmin or any PostgreSQL client.

## Step 3: Create Admin User

After running the migration, create the admin user via the API:

```bash
# Sign up as admin (will create as employee)
curl -X POST http://localhost:5001/api/auth/signup \
  -H "Content-Type: application/json" \
  -d '{
    "email": "admin@gmail.com",
    "password": "password",
    "first_name": "Admin",
    "last_name": "User"
  }'
```

Then manually update the role in PostgreSQL:

```sql
-- Find the user ID
SELECT id FROM users WHERE email = 'admin@gmail.com';

-- Update the role (replace USER_ID with the actual ID)
UPDATE user_roles SET role = 'admin' WHERE user_id = 'USER_ID';
```

Or create directly in SQL (password will be hashed on first login):

```sql
-- Insert admin user (password: password)
-- The password hash will be created by bcrypt on first login attempt
INSERT INTO users (id, email, password, email_verified) 
VALUES (
  gen_random_uuid(),
  'admin@gmail.com', 
  '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy', -- hash for 'password'
  true
) ON CONFLICT (email) DO NOTHING;

-- Create profile
INSERT INTO profiles (id, email, first_name, last_name, department, designation)
SELECT id, email, 'Admin', 'User', 'Administration', 'System Administrator'
FROM users WHERE email = 'admin@gmail.com'
ON CONFLICT (id) DO NOTHING;

-- Create admin role
INSERT INTO user_roles (user_id, role)
SELECT id, 'admin'::app_role
FROM users WHERE email = 'admin@gmail.com'
ON CONFLICT (user_id) DO NOTHING;
```

## Step 4: Verify Setup

Check that tables were created:

```sql
\dt
```

You should see:
- users
- profiles
- user_roles
- attendance
- leave_requests
- payroll
- announcements
- holidays

## Troubleshooting

### Connection Error
- Check PostgreSQL is running: `pg_isready`
- Verify password in DATABASE_URL matches your PostgreSQL password
- Check if database `main_1` exists

### Migration Errors
- Make sure you're connected to the correct database
- Check if tables already exist (drop them first if needed)
- Verify ENUM types are created before tables

