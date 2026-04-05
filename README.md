# NeoGest — Smart Warehouse & Attendance Management

NeoGest is an integrated management platform (WMS/ERP) featuring real-time RFID attendance tracking, product monitoring, and a distributed microservices-based architecture with event-driven synchronization.

## 🚀 Key Features

- **Real-time Attendance**: Automated check-in/out via RFID badges with **LCD v2.0 feedback**.
- **Interactive Dashboards**: Role-specific dashboards (Admin & HubManager) with live statistics and attendance rates.
- **Hardware Integration (SGP)**: ESP32-based RFID reader with 16x2 LCD for live status, check-in confirmation, and server messages.
- **Microservices Architecture**: Distributed system using .NET 8, Ocelot Gateway, MongoDB, Redis, and RabbitMQ.
- **Inventory Management**: Advanced product tracking with physical warehouse location (LED signaling) and manufacturing/expiry dates.
- **Order Management**: Complete system to manage the order lifecycle (Created, Modified, Confirmed, Cancelled).
- **Event-Driven Sync**: Asynchronous stock synchronization between Product and Order services using MassTransit (RabbitMQ).
- **Modern UI**: Professional interface built with Angular (v18/v20), PrimeNG, and Tailwind CSS.

## 🏗️ Architecture

1.  **Frontend (Angular)**: Single Page Application (SPA) communicating with the API Gateway.
2.  **Backend (.NET 8 Microservices)**:
    *   **ApiGateWay** (`:5200`): Routing, Authentication, and Authorization (Ocelot).
    *   **UserOrchestration** (`:5219`): Identity management, RBAC, and attendance tracking (MongoDB).
    *   **ProductService** (`:5000`): Inventory master service (MongoDB).
    *   **OrderService** (`:5001`): Order lifecycle management with local product cache (MongoDB).
3.  **Infrastructure**:
    *   **RabbitMQ**: Message broker for cross-service events.
    *   **Redis**: High-speed cache for session management.
    *   **MongoDB**: Distributed database for persistent storage.
4.  **Hardware (SGP/ESP32)**: RFID reader with **16x2 LCD** and LED status indicators.

## 🔄 Business Flow

1.  **Identity Control**: Admin manages users and assigns RFID badges via the web dashboard.
2.  **Attendance Flow**: Employees scan their badge on the SGP reader. The **LCD** displays personalized welcome messages.
3.  **Inventory Control**: Managers add products with warehouse addresses (Row A, Shelf 3).
4.  **Order Lifecycle**:
    *   **Selection**: HubManager selects products from a synchronized cache.
    *   **Confirmation**: Finalize orders to move them to the "Confirmed" state.
    *   **Cancellation**: Can cancel anytime to automatically restore stock in the `ProductService`.

## 🛠️ Setup & Installation

### 1. Prerequisites (Infrastructure)
*   **Docker** or local instances of: **MongoDB**, **Redis**, and **RabbitMQ** (Default ports).
*   **.NET 8.0 SDK** and **Node.js (LTS)**.

### 2. Automatic Startup (Simplest)
To launch all backend services and the frontend simultaneously:
*   **PowerShell**: `.\run_neogest.ps1`
*   **Bash**: `./run_neogest.sh`

---
*Developed for advanced industrial technologies engineering.*
