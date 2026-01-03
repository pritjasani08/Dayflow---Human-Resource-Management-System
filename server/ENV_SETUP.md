# Environment Setup

Create a `.env` file in the `server` directory with the following content:

```env
DATABASE_URL="postgresql://postgres:YOUR_Password$411@localhost:5432/main_1?schema=public"
PORT=5001
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production
NODE_ENV=development
FRONTEND_URL=http://localhost:5173
```

**Important:** Replace `YOUR_Password$411` with your actual PostgreSQL password.

