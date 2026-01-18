# Quick Setup Guide

## Installation Steps

1. **Install Dependencies**
```bash
npm install
```

2. **Install Backend Dependencies**
```bash
npm install --save @nestjs/typeorm @nestjs/jwt @nestjs/passport @nestjs/config passport passport-jwt typeorm sqlite3 bcrypt class-validator class-transformer
npm install --save-dev @types/passport-jwt @types/bcrypt
```

3. **Install Frontend Dependencies**
```bash
npm install --save @angular/cdk
npm install --save-dev tailwindcss postcss autoprefixer
npx tailwindcss init -p
```

4. **Create .env file**
Copy `.env.example` to `.env` and update values if needed.

5. **Run Backend**
```bash
npm run start:api
# or
nx serve api
```

6. **Run Frontend (in another terminal)**
```bash
npm run start:dashboard
# or
nx serve dashboard
```

## Test Accounts

- **Owner**: owner@example.com / password123
- **Admin**: admin@example.com / password123
- **Viewer**: viewer@example.com / password123

## Access URLs

- Frontend: http://localhost:4200
- Backend API: http://localhost:3000/api

## Notes

- Database is automatically seeded on first run
- SQLite database file: `taskmgmt.db` (created in project root)
- JWT tokens expire after 24 hours
