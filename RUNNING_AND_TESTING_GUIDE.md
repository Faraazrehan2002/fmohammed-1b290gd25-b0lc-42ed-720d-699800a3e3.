# 🚀 Running and Testing Guide

Complete guide to run and test all features of the Secure Task Management System.

## 📋 Table of Contents

1. [Prerequisites](#prerequisites)
2. [Initial Setup](#initial-setup)
3. [Running the Application](#running-the-application)
4. [Testing Features](#testing-features)
5. [Running Tests](#running-tests)
6. [Troubleshooting](#troubleshooting)

---

## 🔧 Prerequisites

- **Node.js** 18+ installed
- **npm** or **yarn** package manager
- **NX CLI** (optional, can use npx)

---

## 🛠 Initial Setup

### Step 1: Install Dependencies

```bash
# Install all project dependencies
npm install
```

This will install:
- Backend dependencies (NestJS, TypeORM, JWT, etc.)
- Frontend dependencies (Angular, TailwindCSS, etc.)
- Testing dependencies (Jest, etc.)

### Step 2: Environment Configuration

Create a `.env` file in the root directory:

```bash
# Copy this content to .env file
JWT_SECRET=your-super-secret-jwt-key-change-in-production
JWT_EXPIRES_IN=24h

# Database Configuration
DB_TYPE=sqlite
DB_DATABASE=taskmgmt.db

# Server Configuration
PORT=3000
FRONTEND_URL=http://localhost:4200
```

**Note:** The database will be automatically created and seeded on first run.

---

## 🏃 Running the Application

### Option 1: Run Both Services Separately (Recommended)

**Terminal 1 - Backend API:**
```bash
# Start the NestJS backend
npm run start:api
# OR
nx serve api
```

The API will be available at: `http://localhost:3000/api`

**Terminal 2 - Frontend Dashboard:**
```bash
# Start the Angular frontend
npm run start:dashboard
# OR
nx serve dashboard
```

The dashboard will be available at: `http://localhost:4200`

### Option 2: Using NX Commands

```bash
# Backend
nx serve api

# Frontend (in another terminal)
nx serve dashboard
```

---

## 🧪 Testing Features

### 1. Authentication Testing

#### Test Accounts
The system comes with 3 pre-seeded test accounts:

| Email | Password | Role | Permissions |
|-------|----------|------|-------------|
| `owner@example.com` | `password123` | Owner | All permissions + Audit logs |
| `admin@example.com` | `password123` | Admin | Task CRUD (no audit logs) |
| `viewer@example.com` | `password123` | Viewer | Read-only (task:read) |

#### Login Flow
1. Navigate to `http://localhost:4200`
2. You'll be redirected to the login page
3. Enter credentials (e.g., `owner@example.com` / `password123`)
4. Click "Sign in" or press Enter
5. You'll be redirected to the dashboard

#### Verify JWT Token
- Open browser DevTools (F12)
- Go to Application/Storage → Local Storage
- Verify `auth_token` is stored
- Verify `auth_user` contains user info

---

### 2. Task Management Testing

#### Create Task
1. Click **"+ New Task"** button (or press `N` key)
2. Fill in the form:
   - Title: "Complete project documentation"
   - Description: "Write comprehensive docs"
   - Category: "Work"
   - Status: "Todo"
3. Click **"Save"**
4. Task should appear in the list

#### Edit Task
1. Click **"Edit"** button on any task
2. Modify fields (title, description, category, status)
3. Click **"Save"**
4. Changes should be reflected immediately

#### Delete Task
1. Click **"Delete"** button on any task
2. Confirm deletion in the popup
3. Task should be removed from the list

#### Filter Tasks
- **By Category:** Select category from dropdown
- **By Status:** Select status (Todo, In Progress, Done)
- **Sort:** Choose sort option (Date, Title, Category)

#### Drag and Drop
1. Click and hold any task card
2. Drag it to a new position
3. Release to reorder tasks

---

### 3. RBAC (Role-Based Access Control) Testing

#### Test as Owner
1. Login as `owner@example.com`
2. **Expected:**
   - ✅ Can create tasks
   - ✅ Can read all tasks
   - ✅ Can update any task
   - ✅ Can delete any task
   - ✅ Can access audit logs (via API)

#### Test as Admin
1. Login as `admin@example.com`
2. **Expected:**
   - ✅ Can create tasks
   - ✅ Can read all tasks
   - ✅ Can update any task
   - ✅ Can delete any task
   - ❌ Cannot access audit logs

#### Test as Viewer
1. Login as `viewer@example.com`
2. **Expected:**
   - ❌ Cannot create tasks (button hidden/disabled)
   - ✅ Can read tasks
   - ❌ Cannot update tasks
   - ❌ Cannot delete tasks

#### Test Organization Scoping
1. Create tasks as different users in different organizations
2. **Expected:**
   - Users can only see tasks from their organization
   - Owners/Admins can see tasks from child organizations
   - Viewers can only see tasks from their own organization

---

### 4. Bonus Features Testing

#### Task Completion Visualization
1. Create multiple tasks with different statuses
2. **Verify:**
   - Bar chart shows task distribution
   - Percentages are calculated correctly
   - Completion rate updates in real-time
   - Colors: Blue (Todo), Yellow (In Progress), Green (Done)

#### Dark/Light Mode Toggle
1. Click the **🌙/☀️** button in the top right
2. **Verify:**
   - Theme switches between light and dark
   - All components adapt to theme
   - Theme persists after page refresh
   - Or press `T` key to toggle

#### Keyboard Shortcuts
1. **Press `N`** - Opens "New Task" modal
2. **Press `T`** - Toggles theme (dark/light)
3. **Press `Esc`** - Closes any open modal
4. **Note:** Shortcuts don't work when typing in input fields

---

### 5. API Testing (Using cURL or Postman)

#### Login
```bash
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "owner@example.com",
    "password": "password123"
  }'
```

**Response:**
```json
{
  "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": "uuid",
    "email": "owner@example.com",
    "role": "Owner",
    "organizationId": "uuid"
  }
}
```

#### Create Task (Requires JWT)
```bash
curl -X POST http://localhost:3000/api/tasks \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -d '{
    "title": "Test Task",
    "description": "Test Description",
    "category": "Work",
    "status": "todo"
  }'
```

#### Get All Tasks
```bash
curl -X GET http://localhost:3000/api/tasks \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

#### Update Task
```bash
curl -X PUT http://localhost:3000/api/tasks/TASK_ID \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -d '{
    "title": "Updated Title",
    "status": "in_progress"
  }'
```

#### Delete Task
```bash
curl -X DELETE http://localhost:3000/api/tasks/TASK_ID \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

#### Get Audit Logs (Owner/Admin only)
```bash
curl -X GET http://localhost:3000/api/audit-log \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

---

## 🧪 Running Tests

### Backend Tests

```bash
# Run all backend tests
npm run test:api
# OR
nx test api

# Run with coverage
nx test api --coverage

# Run specific test file
nx test api --testFile=auth.service.spec.ts
```

**Test Files:**
- `auth.service.spec.ts` - Authentication logic
- `task.service.spec.ts` - Task operations with RBAC
- `jwt-auth.guard.spec.ts` - JWT validation
- `rbac.guard.spec.ts` - Permission checks
- `task.controller.spec.ts` - Task endpoints
- `auth.controller.spec.ts` - Auth endpoints

### Frontend Tests

```bash
# Run all frontend tests
npm run test:dashboard
# OR
nx test dashboard

# Run with coverage
nx test dashboard --coverage
```

**Test Files:**
- `auth.service.spec.ts` - Auth service
- `task.service.spec.ts` - Task service
- `login.component.spec.ts` - Login component

### Watch Mode (Auto-run on changes)

```bash
# Backend watch mode
nx test api --watch

# Frontend watch mode
nx test dashboard --watch
```

---

## 🔍 Feature Testing Checklist

### Core Features
- [ ] Login with valid credentials
- [ ] Login with invalid credentials (should fail)
- [ ] JWT token stored in localStorage
- [ ] Create task
- [ ] Read/list tasks
- [ ] Update task
- [ ] Delete task
- [ ] Filter by category
- [ ] Filter by status
- [ ] Sort tasks
- [ ] Drag and drop reordering

### RBAC Features
- [ ] Owner can perform all operations
- [ ] Admin can perform task CRUD
- [ ] Viewer can only read tasks
- [ ] Permission checks on API endpoints
- [ ] Organization scoping works correctly

### Bonus Features
- [ ] Task completion visualization displays correctly
- [ ] Dark mode toggle works
- [ ] Light mode toggle works
- [ ] Theme persists after refresh
- [ ] Keyboard shortcut `N` opens new task modal
- [ ] Keyboard shortcut `T` toggles theme
- [ ] Keyboard shortcut `Esc` closes modal

### API Features
- [ ] POST /auth/login returns JWT
- [ ] POST /tasks requires authentication
- [ ] GET /tasks returns scoped tasks
- [ ] PUT /tasks/:id requires permission
- [ ] DELETE /tasks/:id requires permission
- [ ] GET /audit-log requires Owner/Admin role
- [ ] Audit logs are created for all actions

---

## 🐛 Troubleshooting

### Issue: Backend won't start

**Error:** `Cannot find module '@nestjs/typeorm'`

**Solution:**
```bash
npm install
```

### Issue: Database not found

**Error:** `SQLITE_CANTOPEN: unable to open database file`

**Solution:**
- The database is created automatically on first run
- Check that you have write permissions in the project directory
- Delete `taskmgmt.db` and restart to recreate

### Issue: Frontend won't start

**Error:** `Cannot find module '@angular/cdk'`

**Solution:**
```bash
npm install
```

### Issue: CORS errors

**Error:** `Access to XMLHttpRequest blocked by CORS policy`

**Solution:**
- Ensure backend is running on port 3000
- Check `.env` file has `FRONTEND_URL=http://localhost:4200`
- Restart backend after changing `.env`

### Issue: JWT token expired

**Error:** `UnauthorizedException: Invalid token`

**Solution:**
- Logout and login again
- Tokens expire after 24 hours (configurable in `.env`)

### Issue: Tests failing

**Error:** Various test failures

**Solution:**
```bash
# Clear node_modules and reinstall
rm -rf node_modules package-lock.json
npm install

# Run tests again
nx test api
nx test dashboard
```

### Issue: Dark mode not working

**Solution:**
- Check `tailwind.config.js` has `darkMode: 'class'`
- Ensure TailwindCSS is properly configured
- Clear browser cache and reload

---

## 📊 Expected Test Results

### Backend Tests
```
PASS  apps/api/src/services/auth.service.spec.ts
PASS  apps/api/src/services/task.service.spec.ts
PASS  libs/auth/src/guards/jwt-auth.guard.spec.ts
PASS  libs/auth/src/guards/rbac.guard.spec.ts
PASS  apps/api/src/controllers/task.controller.spec.ts
PASS  apps/api/src/controllers/auth.controller.spec.ts

Test Suites: 6 passed, 6 total
Tests:       20+ passed
```

### Frontend Tests
```
PASS  apps/dashboard/src/app/services/auth.service.spec.ts
PASS  apps/dashboard/src/app/services/task.service.spec.ts
PASS  apps/dashboard/src/app/components/login/login.component.spec.ts

Test Suites: 3 passed, 3 total
Tests:       10+ passed
```

---

## 🎯 Quick Start Commands

```bash
# 1. Install dependencies
npm install

# 2. Start backend (Terminal 1)
npm run start:api

# 3. Start frontend (Terminal 2)
npm run start:dashboard

# 4. Run tests
npm run test:api
npm run test:dashboard

# 5. Access application
# Frontend: http://localhost:4200
# Backend:  http://localhost:3000/api
```

---

## 📝 Notes

- **Database:** SQLite database (`taskmgmt.db`) is created automatically
- **Seeding:** Database is seeded on first backend start
- **Ports:** Backend (3000), Frontend (4200)
- **JWT Expiry:** 24 hours (configurable in `.env`)
- **Theme:** Persists in localStorage
- **Keyboard Shortcuts:** Work globally except in input fields

---

## ✅ Success Indicators

You'll know everything is working when:

1. ✅ Backend starts without errors
2. ✅ Frontend starts without errors
3. ✅ Can login with test accounts
4. ✅ Can create, read, update, delete tasks
5. ✅ RBAC permissions work correctly
6. ✅ Task visualization shows correct stats
7. ✅ Dark/light mode toggles work
8. ✅ Keyboard shortcuts work
9. ✅ All tests pass
10. ✅ API endpoints return expected responses

---

**Happy Testing! 🎉**
