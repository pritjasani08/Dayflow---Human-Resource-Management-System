# HR Management System - Backend API

Node.js/Express backend with PostgreSQL database.

## Setup Instructions

### 1. Install Dependencies
```bash
cd server
npm install
```

### 2. Configure Environment
Create a `.env` file in the `server` directory:
```env
DATABASE_URL="postgresql://postgres:YOUR_Password$411@localhost:5432/main_1?schema=public"
PORT=5001
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production
NODE_ENV=development
FRONTEND_URL=http://localhost:5173
```

### 3. Create Database
Make sure PostgreSQL is running and create the database:
```sql
CREATE DATABASE main_1;
```

### 4. Run Migrations
Run the SQL migration script:
```bash
psql -U postgres -d main_1 -f migrations/create_tables.sql
```

Or manually run the SQL from `migrations/create_tables.sql` in your PostgreSQL client.

### 5. Start Server
```bash
npm run dev
```

The server will run on `http://localhost:5001`

## API Endpoints

### Authentication
- `POST /api/auth/signin` - Sign in
- `POST /api/auth/signup` - Sign up
- `POST /api/auth/verify-email` - Verify email
- `POST /api/auth/resend-verification` - Resend verification

### Users
- `GET /api/users/profile` - Get user profile
- `PUT /api/users/profile` - Update profile
- `GET /api/users` - Get all users (admin/hr only)

### Attendance
- `POST /api/attendance/checkin` - Check in
- `POST /api/attendance/checkout` - Check out
- `GET /api/attendance/me` - Get my attendance
- `GET /api/attendance/all` - Get all attendance (admin/hr only)

### Leaves
- `POST /api/leaves` - Create leave request
- `GET /api/leaves/me` - Get my leaves
- `GET /api/leaves` - Get all leaves (admin/hr only)
- `PUT /api/leaves/:id/status` - Update leave status (admin/hr only)

### Payroll
- `GET /api/payroll/me` - Get my payroll
- `GET /api/payroll` - Get all payroll (admin/hr only)
- `POST /api/payroll` - Create payroll (admin/hr only)

### Announcements
- `POST /api/announcements` - Create announcement (admin/hr only)
- `GET /api/announcements` - Get announcements
- `PUT /api/announcements/:id` - Update announcement (admin/hr only)
- `DELETE /api/announcements/:id` - Delete announcement (admin/hr only)

### Holidays
- `POST /api/holidays` - Create holiday (admin/hr only)
- `GET /api/holidays` - Get holidays
- `PUT /api/holidays/:id` - Update holiday (admin/hr only)
- `DELETE /api/holidays/:id` - Delete holiday (admin/hr only)

## Authentication

All protected routes require a JWT token in the Authorization header:
```
Authorization: Bearer <token>
```

## Database Schema

See `migrations/create_tables.sql` for the complete database schema.

