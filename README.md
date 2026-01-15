# NX Monorepo: RBAC Task Management System

A comprehensive Role-Based Access Control (RBAC) system with hierarchical organization structure, built using NX monorepo architecture.

## 🚀 Setup Instructions

### Prerequisites
- Node.js (v18+ recommended)
- npm or yarn
- NX CLI (included as dev dependency)

### Installation
```bash
npm install
```

### Database Seeding

From the root directory, run the following:

```bash
cd ./apps/api/src
ts-node ./seed.ts
cd ../../..
```

This will create four sample users with the following information:

- Username: owner1 | Password: password1 | Roles: Owner | Org: Org 1
- Username: admin1 | Password: password1 | Roles: Owner | Org: Org 1
- Username: viewer1 | Password: password1 | Roles: Viewer | Org: Org 1
- Username: owner2 | Password: password2 | Roles: Owner | Org: Org 2

### Environment Configuration (.env)

Create a `.env` file in the root directory based on `.env.example`:

```env
NODE_ENV=development
PORT=3000

# JWT Configuration
JWT_SECRET=your_secure_jwt_secret_here
JWT_EXPIRES_IN=1h

# Database Configuration
DB_TYPE=sqlite
DB_DATABASE=./src/db.sqlite
DB_SYNCHRONIZE=true
```

**Production Note:** For production, use `.env.production` with appropriate secrets and disable `DB_SYNCHRONIZE`.


### Running Applications

#### Backend (NestJS API)
```bash
npm run start:api
```
- Runs on port 3000 by default
- Auto-creates SQLite database if not exists
- Includes JWT authentication and RBAC middleware

#### Frontend (Angular Dashboard)
```bash
npm run start:dashboard
```
- Runs on port 4200 by default
- Connects to backend API
- Includes role-based UI components

## 🏗️ Architecture Overview

### NX Monorepo Layout

```
ldake-test/
├── apps/
│   ├── api/              # NestJS backend
│   │   ├── src/
│   │   │   ├── entities/  # TypeORM entities
│   │   │   ├── modules/   # Feature modules (auth, tasks, audit)
│   │   │   └── main.ts    # Entry point
│   └── dashboard/        # Angular frontend
│       ├── src/
│       │   ├── app/       # Angular components
│       │   ├── core/      # Services and models
│       │   └── main.ts    # Entry point
├── libs/
│   ├── auth/             # Shared RBAC logic
│   │   └── rbac/         # Role hierarchy and permission mapping
│   └── data/             # Shared enums and types
└── package.json          # Root workspace config
```

### Rationale for Monorepo Structure

1. **Code Sharing**: Shared RBAC logic between frontend and backend
2. **Consistent Type Safety**: TypeScript interfaces shared across apps
3. **Unified Development**: Single build/test process
4. **Dependency Management**: Centralized package versions
5. **Atomic Commits**: Changes to shared code and apps in single commits

### Shared Libraries/Modules

1. **@auth/rbac**: Core RBAC implementation
   - `RbacService`: Permission checking logic
   - `RoleHierarchy`: Role inheritance structure
   - `PermissionMap`: Permission-to-role mappings

2. **@data/enums**: Shared TypeScript enums
   - `Role`: OWNER, ADMIN, VIEWER
   - `Permission`: Task and audit permissions

## 📊 Data Model Explanation

### Entity-Relationship Diagram (ERD)

```mermaid
erDiagram
    ORGANIZATION ||--o{ ORGANIZATION : "parent-child"
    ORGANIZATION ||--o{ USER : "contains"
    USER ||--o{ ROLE : "has"
    ROLE ||--o{ PERMISSION : "grants"
    USER ||--o{ TASK : "creates"
    USER ||--o{ AUDIT : "generates"

    ORGANIZATION {
        string id PK
        string name
        string parent_id FK
    }

    USER {
        number id PK
        string username
        string password
        string organization_id FK
    }

    ROLE {
        string id PK
        string name
    }

    PERMISSION {
        string id PK
        string name
    }

    TASK {
        string id PK
        string title
        string description
        number order
        string user_id FK
    }

    AUDIT {
        string id PK
        string action
        string entity_type
        string entity_id
        string user_id FK
        datetime timestamp
    }
```

### Schema Description

1. **Organization**: Hierarchical structure with parent-child relationships
2. **User**: Belongs to one organization, has multiple roles
3. **Role**: Contains multiple permissions (Owner, Admin, Viewer)
4. **Permission**: Granular access control (task:create, task:read, etc.)
5. **Task**: Business entity with ordering capability
6. **Audit**: Tracks all user actions for compliance

## 🔐 Access Control Implementation

### Role Hierarchy

```
Owner (Highest)
├── Admin
└── Viewer (Lowest)
```

**Inheritance Rules:**
- Owner inherits all permissions from Admin and Viewer
- Admin inherits all permissions from Viewer
- Viewer has only basic read permissions

### Permission Matrix

| Permission       | Owner | Admin | Viewer |
|------------------|-------|-------|--------|
| CREATE_TASK      | ✅    | ✅    | ❌     |
| READ_TASK        | ✅    | ✅    | ✅     |
| UPDATE_TASK      | ✅    | ✅    | ❌     |
| DELETE_TASK      | ✅    | ❌    | ❌     |
| VIEW_AUDIT_LOG   | ✅    | ✅    | ❌     |

### JWT Authentication Flow

1. User logs in with credentials → `/auth/login`
2. Backend validates credentials and generates JWT
3. JWT contains user ID, roles, and organization
4. Frontend stores JWT in memory (or secure storage)
5. All subsequent requests include JWT in Authorization header
6. `JwtAuthGuard` validates JWT signature and expiration
7. `RolesGuard` checks user roles against required permissions
8. `RbacService` performs final permission validation

### Organization Hierarchy

- Organizations form a tree structure
- Users inherit permissions within their organization context
- Parent organizations can manage child organizations
- Access control is scoped to organization boundaries

## 📚 API Documentation

### Base URL
`http://localhost:3000/api`

### Authentication
All endpoints require JWT authentication except `/auth/login`

### Endpoints

#### Auth
**POST** `/auth/login`
- Request:
  ```json
  {
    "username": "string",
    "password": "string"
  }
  ```
- Response:
  ```json
  {
    "access_token": "jwt.token.here",
    "user": {
      "id": 1,
      "username": "admin",
      "roles": ["Owner"],
      "organization": {
        "id": "org-uuid",
        "name": "Main Org"
      }
    }
  }
  ```

#### Tasks
**GET** `/tasks`
- Roles: Owner, Admin, Viewer
- Response: Array of tasks

**POST** `/tasks`
- Roles: Owner, Admin
- Request:
  ```json
  {
    "title": "New Task",
    "description": "Task description",
    "order": 1
  }
  ```
- Response: Created task object

**PUT** `/tasks/reorder`
- Roles: Owner, Admin
- Request:
  ```json
  [
    {"id": "task1", "order": 1},
    {"id": "task2", "order": 2}
  ]
  ```

**PUT** `/tasks/:id`
- Roles: Owner, Admin
- Request: Partial task object

**DELETE** `/tasks/:id`
- Roles: Owner only

#### Audit
**GET** `/audit`
- Roles: Owner, Admin
- Response: Array of audit logs

## 🔮 Future Considerations

### Advanced Role Delegation
- Temporary role assignments with expiration
- Role delegation with approval workflows
- Context-specific roles (project-level permissions)
- Role escalation with audit trails

### Production-Ready Security
- JWT Refresh Tokens: Implement short-lived access tokens with long-lived refresh tokens
- CSRF Protection: Add anti-CSRF tokens for state-changing operations
- RBAC Caching: Cache permission checks with invalidation on role changes
- Rate Limiting: Protect authentication endpoints
- IP Whitelisting: For sensitive operations

### Scaling Permission Checks
- Permission Indexing: Database-level optimization for role-permission joins
- Batch Permission Checks: Bulk validation for UI rendering
- Permission Pre-fetching: Load user permissions on login
- Distributed Caching: Redis for shared permission cache
- Graph-Based RBAC: For complex permission inheritance

## 🛠️ Development Workflow

### Common Commands
```bash
# Run both apps in parallel
npm run start:api & npm run start:dashboard

# Build for production
npm run build

# Run tests
npm run test

# Add new library
nx generate @nrwl/js:lib new-lib --directory=libs/new-lib
```

### Database Management
- SQLite is used for development (file-based)
- For production, consider PostgreSQL/MySQL
- Database schema is auto-synchronized in development
- Migrations should be implemented for production

### Testing Strategy
- Unit tests for shared libraries
- Integration tests for API endpoints
- E2E tests for frontend workflows
- RBAC-specific tests for permission scenarios

## 🧪 Running Tests

### Test Infrastructure
This monorepo uses Jest for testing with the following configuration:

- **Backend**: Jest with TypeScript support for NestJS
- **Shared Libraries**: Jest for testing shared business logic

### Running Tests
```bash
# Run all tests
npx nx test api

# Or run specific test suites
npx jest --config=libs/auth/jest.config.js    # auth tests
npx jest --config=apps/api/jest.config.js    # backend tests
```

### Running Specific Test Suites

**RBAC Service Tests** (Core permission logic):
```bash
npx jest libs/auth/src/rbac/rbac.service.spec.ts --config=libs/auth/jest.config.js --verbose
```

**Authentication Service Tests**:
```bash
npx jest apps/api/src/modules/auth/auth.service.spec.ts --config=apps/api/jest.config.js --verbose
```

### Using Nx Test Targets
```bash
# Test API backend
npx nx test api
```

### Test Coverage
Generate test coverage reports:
```bash
npx jest --coverage
```
Coverage reports are generated in the `coverage/` directory with:
- HTML reports for visual inspection
- Text summaries for CI/CD integration
- Detailed coverage by file and function

### Test Configuration Files
- `jest.config.js` - Root Jest configuration
- `apps/api/jest.config.js` - API backend configuration
- `libs/auth/jest.config.js` - Auth library configuration

## 📦 Deployment Considerations

### Containerization
```dockerfile
# Example Dockerfile for API
FROM node:18
WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .
RUN npm run build:api
CMD ["npm", "run", "start:api"]
```

### Scaling
- API can be horizontally scaled
- Frontend uses static hosting (Vercel, Netlify, S3)
- Database connection pooling required for production
- Consider API gateway for microservices evolution
