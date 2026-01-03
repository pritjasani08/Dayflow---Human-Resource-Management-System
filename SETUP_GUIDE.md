# Complete Setup Guide - HR Management System

## 🎨 Color Changes Applied

✅ **Primary Color**: Changed from yellow to **#0c1326** (Deep Navy Blue)
✅ **Comfortable Color Palette**: 
   - Primary: Deep Navy (#0c1326)
   - Secondary: Soft Teal
   - Accent: Soft Blue
   - Success: Comfortable Green
   - Warning: Comfortable Amber
   - Info: Comfortable Blue

✅ **Unique Colors**: Each tab/page now has comfortable, eye-friendly colors

## 🗄️ PostgreSQL Database Setup

### Step 1: Install PostgreSQL
Make sure PostgreSQL is installed and running on your system.

### Step 2: Create Database
Open PostgreSQL (psql or pgAdmin) and run:
```sql
CREATE DATABASE main_1;
```

### Step 3: Run Migration
Run the SQL script to create all tables:
```bash
psql -U postgres -d main_1 -f server/migrations/create_tables.sql
```

Or copy the SQL from `server/migrations/create_tables.sql` and run it in your PostgreSQL client.

### Step 4: Configure Backend
1. Navigate to `server` directory
2. Create `.env` file (see `server/ENV_SETUP.md` for template)
3. Update `DATABASE_URL` with your PostgreSQL password:
   ```env
   DATABASE_URL="postgresql://postgres:YOUR_Password$411@localhost:5432/main_1?schema=public"
   PORT=5001
   JWT_SECRET=your-super-secret-jwt-key
   NODE_ENV=development
   FRONTEND_URL=http://localhost:5173
   ```

### Step 5: Install Backend Dependencies
```bash
cd server
npm install
```

### Step 6: Start Backend Server
```bash
npm run dev
```

The backend will run on `http://localhost:5001`

## 🎨 Frontend Setup

### Step 1: Install Dependencies (if not already done)
```bash
cd day
npm install
```

### Step 2: Start Frontend
```bash
npm run dev
```

The frontend will run on `http://localhost:5173`

## ✅ Verification

1. **Backend Health Check**: Visit `http://localhost:5001/api/health`
   - Should return: `{ status: 'OK', message: 'HR Management System API is running' }`

2. **Frontend**: Visit `http://localhost:5173`
   - Should see the login page with new color scheme (#0c1326)

3. **Test Login**:
   - Email: `admin@gmail.com`
   - Password: `password`

## 📝 Next Steps

The frontend is still using Supabase. To fully migrate to PostgreSQL:

1. Update `AuthContext.tsx` to use the new API endpoints
2. Replace all Supabase calls with API calls to `http://localhost:5001/api/*`
3. Store JWT token in localStorage
4. Update all pages to use the new API

Would you like me to update the frontend to use the new PostgreSQL backend API?

