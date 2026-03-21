# NeoGest Frontend - User Orchestration Integration

This project is a PrimeNG-based frontend integrated with the NeoGest User Orchestration microservice.

## Features

- **Role-Based Access Control (RBAC)**: Supports roles: `Admin`, `HubManager`, and `HubAgent`.
- **Authentication**: JWT-based login and logout system.
- **Route Protection**: 
  - `AuthGuard`: Prevents unauthenticated access to the dashboard.
  - `RoleGuard`: Restricts `User Management` and `Role Management` to the `Admin` role.
- **Dynamic Navigation**: Sidebar menu automatically filters items based on the logged-in user's role.
- **User Management**: Admin-only interface for viewing all employees.

## Project Structure

- `src/app/pages/service/auth.service.ts`: Handles authentication, token storage, and role verification.
- `src/app/guard/`: Contains `auth.guard.ts` and `role.guard.ts`.
- `src/app/pages/auth/login.ts`: Updated login component with redirection logic.
- `src/app/layout/component/app.menu.ts`: Dynamic menu configuration.
- `src/app/pages/UserManag/usermanag.ts`: Admin interface for user orchestration.

## Integration Details

The project connects to the backend at `https://localhost:7005/neogest/api/user`.

### Access Restrictions

| Role | Access Level |
|---|---|
| Admin | Full Access (User Management, Dashboard, Profile) |
| HubManager | Dashboard, Profile, Warehouse |
| HubAgent | Dashboard, Profile |

## Getting Started

1. Ensure the Backend User Orchestration service is running.
2. Run `npm install`.
3. Run `npm run dev` to start the development server.
