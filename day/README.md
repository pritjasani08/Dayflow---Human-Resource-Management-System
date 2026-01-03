# HR Management System - Frontend

React + TypeScript frontend for the HR Management System.

## Setup Instructions

### 1. Install Dependencies
```bash
cd day
npm install
```

### 2. Configure Environment
Create a `.env` file in the `day` directory:
```env
VITE_API_URL=http://localhost:5001/api
```

### 3. Start Development Server
```bash
npm run dev
```

The application will be available at `http://localhost:5173`

## Features

- **Authentication**: Sign in, sign up, email verification
- **Dashboard**: Overview of attendance, leaves, and announcements
- **Attendance Management**: Check in/out, view attendance history
- **Leave Management**: Request leaves, view leave balances
- **Payroll**: View payroll information
- **Profile**: Edit profile information and upload avatar
- **Admin Features**: Manage employees, leaves, payroll, announcements, and holidays

## Tech Stack

- React 18
- TypeScript
- Vite
- Tailwind CSS
- React Router
- Custom API client for PostgreSQL backend

## Backend API

Make sure the backend server is running on `http://localhost:5001` before starting the frontend.

See `../server/README.md` for backend setup instructions.
