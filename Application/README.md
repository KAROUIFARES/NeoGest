# NeoGest - Warehouse Management System

NeoGest is a modular warehouse management solution built with a microservices architecture for the backend and a modern Angular (PrimeNG) frontend.

## 🏗 Architecture

- **Backend**: ASP.NET Core 8.0, MongoDB, Redis, JWT, RabbitMQ (MassTransit).
- **Services**: User Orchestration, Product Service, Order Service (under HubService).
- **Frontend**: Angular 18+, PrimeNG v18, Tailwind CSS.

## 🚀 Key Features

### 🔐 Authentication & Authorization
- **JWT-Based Security**: Secure login and session handling.
- **Session Management**: Refresh tokens and session stores powered by Redis.
- **RBAC**: Role-Based Access Control featuring roles like **Admin**, **HubManager**, **ManagerEntrepot**, and **HubAgent**.
- **English Localized**: All user interfaces are fully translated into English.

### 👥 System Administration (Admin Only)
- **User Lifecycle**: Complete dashboard to manage employees (Creation, Modification, Activation/Deactivation).
- **Role Management**: Dedicated interface to manage system roles and permissions.
- **Independent RFID Workflow**: Decoupled RFID tag assignment allows creating users without an immediate physical badge. Badges are assigned via a dedicated post-creation scan action.
- **Force Password Reset**: Administrative control to reset user credentials.

### 📦 Warehouse & Product Management
- **Smart Stock Filtering**: Toggle between "In Stock" and "Out of Stock" items for efficient inventory review.
- **Physical Tracking**: Assign warehouse addresses to products and trigger physical LED signals for rapid item location.
- **Full CRUD Ops**: Detailed product tracking including manufacturing, entry, and expiry dates.
- **Agent Attendance**: Real-time monitoring of Hub Agent presence and clock-in status for Hub Managers.

### 🧾 Order Management (HubManager Only)
- **Order Lifecycle**: Dedicated service to manage orders (Creation, Modification, Cancellation).
- **Async Synchronization**: Every order creation or cancellation automatically updates product quantities in the Product Service via asynchronous messaging.
- **Product Sync**: Products created in the Product Service are automatically synchronized to the Order Service's local cache.

### 📊 Role-Specific Dashboards
- **Tailored Views**: Custom dashboard experiences for each role (e.g., Attendance for agents, Inventory for managers, System control for admins).
- **Quick Actions**: Integrated navigation tiles for the most common tasks based on the user's role.

## 🛠 Installation & Setup

### Prerequisites
1. Ensure **MongoDB**, **Redis**, and **RabbitMQ** are running locally.
2. Ensure you have the **.NET 8.0 SDK** and **Node.js** installed.

### Backend Services
1. **User Orchestration Service**:
   - Navigate to `Backend/NeoGest.Api/NeoGest.UserOrchestration`.
   - Run `dotnet run` (Accessible on port `5219`).
2. **Product Service**:
   - Navigate to `Backend/NeoGest.Api/NeoGest.HubService/NeoGest.ProductService`.
   - Run `dotnet run` (Accessible on port `5000`).
3. **Order Service**:
   - Navigate to `Backend/NeoGest.Api/NeoGest.HubService/NeoGest.OrderService`.
   - Run `dotnet run` (Accessible on port `5001`).

### Frontend Application
1. Navigate to the `Frontend` directory.
2. Run `npm install` (first time only).
3. Run `npx ng serve` or `npm run start`.
4. Open your browser at `http://localhost:4200`.

## 🔑 Default Admin Account
- **Email**: `admin@neogest.com`
- **Password**: `Admin123!`
