# fmohammed-1b290gd25-b0lc-42ed-720d-699800a3e3.

# Secure Task Management System

A full-stack task management system with role-based access control (RBAC) built using NX monorepo, NestJS backend, and Angular frontend.

## 📋 Table of Contents

- [Overview](#overview)
- [Quick Start](#quick-start)
- [Architecture](#architecture)
- [Setup Instructions](#setup-instructions)
- [Data Model](#data-model)
- [Access Control Implementation](#access-control-implementation)
- [API Documentation](#api-documentation)
- [Testing](#testing)
- [Future Considerations](#future-considerations)

## ⚡ Quick Start

For a quick start guide, see [QUICK_START.md](./QUICK_START.md)

For comprehensive running and testing instructions, see [RUNNING_AND_TESTING_GUIDE.md](./RUNNING_AND_TESTING_GUIDE.md)

## 🎯 Overview

This system provides secure task management with:
- **JWT-based Authentication**: Real authentication (not mock)
- **Role-Based Access Control (RBAC)**: Owner, Admin, Viewer roles
- **Organization Hierarchy**: 2-level organization structure
- **Permission System**: Fine-grained permission checks
- **Audit Logging**: Track all access and modifications
- **Responsive UI**: Modern Angular dashboard with TailwindCSS

## 🏗 Architecture

### Monorepo Structure

```
taskmgmt-rbac/
├── apps/
│   ├── api/              # NestJS backend
│   └── dashboard/        # Angular frontend
├── libs/
│   ├── data/             # Shared TypeScript interfaces & DTOs
│   └── auth/             # Reusable RBAC logic and decorators
└── package.json
```

### Technology Stack

**Backend:**
- NestJS 11
- TypeORM
- SQLite (can be switched to PostgreSQL)
- JWT Authentication
- bcrypt for password hashing

**Frontend:**
- Angular 21
- TailwindCSS
- Angular CDK Drag & Drop
- RxJS for state management

## 🚀 Setup Instructions

### Prerequisites

- Node.js 18+ and npm
- NX CLI (installed globally or via npx)

### Installation

1. **Install Dependencies**

```bash
npm install
```

2. **Install Additional Backend Dependencies**

```bash
npm install --save @nestjs/typeorm @nestjs/jwt @nestjs/passport @nestjs/config passport passport-jwt typeorm sqlite3 bcrypt class-validator class-transformer
npm install --save-dev @types/passport-jwt @types/bcrypt
```

3. **Install Additional Frontend Dependencies**

```bash
npm install --save @angular/cdk
npm install --save-dev tailwindcss postcss autoprefixer
npx tailwindcss init
```

4. **Environment Configuration**

Create a `.env` file in the root directory:

```env
# JWT Configuration
JWT_SECRET=your-super-secret-jwt-key-change-in-production
JWT_EXPIRES_IN=24h

# Database Configuration
DB_TYPE=sqlite
DB_DATABASE=taskmgmt.db

# Server Configuration
PORT=3000
FRONTEND_URL=http://localhost:4200
```

### Running the Applications

**Backend (API):**

```bash
nx serve api
```

The API will be available at `http://localhost:3000/api`

**Frontend (Dashboard):**

```bash
nx serve dashboard
```

The dashboard will be available at `http://localhost:4200`

### Database Seeding

The database is automatically seeded on application startup with:
- 3 Roles: Owner, Admin, Viewer
- 3 Organizations: Parent Organization, Child Organization 1, Child Organization 2
- 3 Test Users:
  - `owner@example.com` / `password123` (Owner role)
  - `admin@example.com` / `password123` (Admin role)
  - `viewer@example.com` / `password123` (Viewer role)

## 📊 Data Model

### Entity Relationship Diagram

```
┌─────────────┐
│   Users     │
├─────────────┤
│ id (PK)     │
│ email       │
│ password    │
│ orgId (FK)  │──┐
│ roleId (FK) │──┼──┐
└─────────────┘  │  │
                 │  │
┌─────────────┐  │  │  ┌─────────────┐
│Organization │◄─┘  │  │    Roles    │
├─────────────┤     │  ├─────────────┤
│ id (PK)     │     │  │ id (PK)     │
│ name        │     │  │ name        │
│ parentId    │     │  │ permissions │
└─────────────┘     │  └─────────────┘
                    │
┌─────────────┐     │
│   Tasks     │     │
├─────────────┤     │
│ id (PK)     │     │
│ title       │     │
│ description │     │
│ status      │     │
│ category    │     │
│ orgId (FK)  │─────┘
│ createdById │─────┐
└─────────────┘     │
                    │
┌─────────────┐     │
│ Audit Logs  │     │
├─────────────┤     │
│ id (PK)     │     │
│ userId      │─────┘
│ action      │
│ resourceType│
│ resourceId  │
│ details     │
│ ipAddress   │
│ createdAt   │
└─────────────┘
```

### Schema Details

**Users:**
- Stores user credentials and associations
- Linked to Organization and Role

**Organizations:**
- 2-level hierarchy (parent-child)
- Supports organizational scoping

**Roles:**
- Owner: Full access including audit logs
- Admin: Full task management
- Viewer: Read-only access

**Tasks:**
- Belongs to an organization
- Created by a user
- Has status (todo, in_progress, done) and category

**Audit Logs:**
- Tracks all user actions
- Includes IP address and timestamps

## 🔐 Access Control Implementation

### Role Hierarchy

1. **Owner**: Highest privilege
   - All permissions
   - Can access audit logs
   - Can access child organizations

2. **Admin**: Management level
   - Task CRUD operations
   - Can access child organizations
   - Cannot access audit logs

3. **Viewer**: Read-only
   - Only task read permission
   - Cannot access child organizations

### Permission System

Permissions are defined in `@taskmgmt/data`:
- `task:create` - Create new tasks
- `task:read` - View tasks
- `task:update` - Modify tasks
- `task:delete` - Remove tasks
- `audit:read` - View audit logs

### JWT Integration

1. **Login Flow:**
   - User authenticates with email/password
   - Backend validates credentials
   - JWT token issued with user payload (id, email, role, permissions, organizationId)

2. **Request Flow:**
   - Frontend includes JWT in `Authorization: Bearer <token>` header
   - `JwtAuthGuard` validates token and extracts user payload
   - `RbacGuard` checks permissions/roles
   - Request proceeds if authorized

3. **Access Control Decorators:**
   - `@RequirePermissions(Permission.TASK_CREATE)` - Requires specific permission
   - `@RequireRoles(RoleType.OWNER)` - Requires specific role

### Organization Scoping

- Users can only access tasks from their organization
- Owners and Admins can access tasks from child organizations
- Task creation automatically scoped to user's organization

### Implementation Files

- **Guards**: `libs/auth/src/guards/`
  - `jwt-auth.guard.ts` - JWT validation
  - `rbac.guard.ts` - Permission/role checking

- **Decorators**: `libs/auth/src/decorators/`
  - `permissions.decorator.ts` - Permission requirements
  - `roles.decorator.ts` - Role requirements

- **Services**: `apps/api/src/services/`
  - `task.service.ts` - Task operations with access control
  - `auth.service.ts` - Authentication logic

## 📡 API Documentation

### Base URL
```
http://localhost:3000/api
```

### Authentication

#### POST /auth/login
Authenticate user and receive JWT token.

**Request:**
```json
{
  "email": "owner@example.com",
  "password": "password123"
}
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

### Tasks

All task endpoints require JWT authentication.

#### POST /tasks
Create a new task. Requires `task:create` permission.

**Request:**
```json
{
  "title": "Complete project",
  "description": "Finish the task management system",
  "category": "Work",
  "status": "todo"
}
```

**Response:**
```json
{
  "id": "uuid",
  "title": "Complete project",
  "description": "Finish the task management system",
  "status": "todo",
  "category": "Work",
  "organizationId": "uuid",
  "createdById": "uuid",
  "createdAt": "2024-01-17T00:00:00.000Z",
  "updatedAt": "2024-01-17T00:00:00.000Z"
}
```

#### GET /tasks
List all accessible tasks. Requires `task:read` permission.

**Response:**
```json
[
  {
    "id": "uuid",
    "title": "Complete project",
    "status": "todo",
    "category": "Work",
    ...
  }
]
```

#### GET /tasks/:id
Get a specific task. Requires `task:read` permission.

#### PUT /tasks/:id
Update a task. Requires `task:update` permission.

**Request:**
```json
{
  "title": "Updated title",
  "status": "in_progress"
}
```

#### DELETE /tasks/:id
Delete a task. Requires `task:delete` permission.

### Audit Logs

#### GET /audit-log
View audit logs. Requires `audit:read` permission (Owner/Admin only).

**Response:**
```json
[
  {
    "id": "uuid",
    "userId": "uuid",
    "action": "CREATE",
    "resourceType": "Task",
    "resourceId": "uuid",
    "details": "...",
    "ipAddress": "127.0.0.1",
    "createdAt": "2024-01-17T00:00:00.000Z"
  }
]
```

## 🧪 Testing

### Backend Tests

Run backend tests:
```bash
nx test api
```

Test coverage includes:
- Authentication service
- Task service with RBAC
- Guards and decorators
- API endpoints

### Frontend Tests

Run frontend tests:
```bash
nx test dashboard
```

## 🔮 Future Considerations

### Advanced Role Delegation
- Allow users to delegate permissions temporarily
- Role inheritance from parent organizations
- Custom role creation

### Production-Ready Security
- **JWT Refresh Tokens**: Implement refresh token rotation
- **CSRF Protection**: Add CSRF tokens for state-changing operations
- **RBAC Caching**: Cache permission checks for performance
- **Rate Limiting**: Prevent abuse with rate limiting middleware
- **Input Validation**: Enhanced validation with class-validator
- **SQL Injection Prevention**: Use parameterized queries (already done with TypeORM)

### Scaling Permission Checks
- **Redis Caching**: Cache user permissions in Redis
- **Permission Indexing**: Database indexes for faster permission lookups
- **Batch Permission Checks**: Optimize multiple permission checks
- **GraphQL**: Consider GraphQL for flexible permission queries

### Additional Features
- **Task Assignments**: Assign tasks to specific users
- **Comments**: Add comments to tasks
- **File Attachments**: Attach files to tasks
- **Notifications**: Real-time notifications for task updates
- **Advanced Filtering**: More sophisticated task filtering
- **Export/Import**: Export tasks to CSV/JSON

## 📝 License

MIT

## 👤 Author

Created as part of a coding challenge demonstrating:
- Secure RBAC implementation
- JWT authentication
- Modular NX monorepo architecture
- Clean code structure
- Comprehensive documentation
