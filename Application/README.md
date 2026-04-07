# NeoGest - Application Ecosystem

This directory contains the central application suite, including the Angular frontend and the .NET 8 microservices backend.

## 🏗 Architecture & Design

### 🌐 API Gateway (Ocelot)
- **Port**: `5200`
- **Role**: Central entry point for the frontend. Handles route aggregation, authentication validation, and forwarding to specific microservices.

### 👤 User Orchestration Service
- **Port**: `5219`
- **Database**: MongoDB (`neogest_db`)
- **Key Features**: JWT authentication, Role-Based Access Control (RBAC), and real-time attendance logging from RFID scans.

### 📦 Product Service
- **Port**: `5000`
- **Database**: MongoDB (`product_db`)
- **Role**: Master of truth for inventory. Manages basic product data and coordinates with other services via RabbitMQ (MassTransit).

### 🧾 Order Service
- **Port**: `5001`
- **Database**: MongoDB (`order_db`)
- **Role**: Handles the order lifecycle. Features a high-performance local **Product Cache** synchronized asynchronously with the `ProductService`. Includes **Product Localization** (WarehouseAddress) to assist agents in fulfillment.
- **Workflow**: Supports transition from `Nouveau` -> `Confirmé` -> `InPreparation` -> `Prepared`.

### 🧩 Common Library
- Shared contracts, MongoDB extensions, and MassTransit configuration used across all backend services.

## 🎨 Professional User Interface
The UI is a modular SPA built with **Angular 18+** and **PrimeNG 20**:
*   **User Admin**: Dashboard to manage employee life-cycles and RFID badge linking.
*   **Inventory Table**: Dynamic product list with stock filters and LED location triggers.
*   **Order Management (Hub Manager)**: Dynamic tabbed dashboard to manage lifecycle and **Assign Agents** to specific orders with custom instructions.
*   **Preparation Interface (Hub Agent)**: Dedicated task view for agents to locate products via **WarehouseAddress** and mark orders as prepared.

## 🚀 Rapid Development Setup

1. **Infrastructure**: Ensure MongoDB, Redis (LTS), and RabbitMQ are reachable.
2. **Launch Script**:
   ```powershell
   .\run_neogest.ps1
   ```
3. **Manual Frontend Setup**:
   ```bash
   cd Frontend
   npm install
   npm run start
   ```

---
*NeoGest - Modernizing Industrial Logistics.*
