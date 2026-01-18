# ⚡ Quick Start Guide

## 🚀 Setup (One-Time)

```bash
# 1. Install dependencies
npm install

# 2. Create .env file (copy from README or SETUP.md)
# JWT_SECRET=your-secret-key
# PORT=3000
# FRONTEND_URL=http://localhost:4200
```

## ▶️ Running the Application

### Terminal 1 - Backend
```bash
npm run start:api
# API runs on http://localhost:3000/api
```

### Terminal 2 - Frontend
```bash
npm run start:dashboard
# Dashboard runs on http://localhost:4200
```

## 🔐 Test Accounts

| Email | Password | Role |
|-------|----------|------|
| `owner@example.com` | `password123` | Owner |
| `admin@example.com` | `password123` | Admin |
| `viewer@example.com` | `password123` | Viewer |

## 🧪 Run Tests

```bash
# Backend tests
npm run test:api

# Frontend tests
npm run test:dashboard
```

## ⌨️ Keyboard Shortcuts

- **N** - New Task
- **T** - Toggle Theme (Dark/Light)
- **Esc** - Close Modal

## 🎯 Quick Test Checklist

1. ✅ Login with `owner@example.com` / `password123`
2. ✅ Click "+ New Task" (or press N)
3. ✅ Create a task
4. ✅ Click theme toggle (or press T)
5. ✅ Filter tasks by category/status
6. ✅ Drag and drop tasks
7. ✅ Check task completion visualization
8. ✅ Edit and delete tasks

## 📚 Full Documentation

See `RUNNING_AND_TESTING_GUIDE.md` for complete documentation.
