# NeoGest — Smart Warehouse & Attendance Management

<p align="center">
  <img src="Application/Frontend/src/assets/Image/NeoGest.png" alt="NeoGest Logo" width="350"/>
</p>

NeoGest is an integrated management platform (WMS/ERP) featuring real-time RFID attendance tracking, product monitoring, order lifecycle management, and a distributed microservices-based architecture with event-driven synchronization.

---

## 🚀 Key Features

- **Real-time Attendance**: Automated check-in/out via RFID badges with **LCD feedback** displayed on an ESP32-based SGP reader.
- **Role-Based Dashboards**: Dedicated dashboards for **Admin**, **HubManager**, and **HubAgent** roles with live statistics and attendance rates.
- **Hardware Integration (SLP)** : **Full integration** of the Smart Location Picker (SLP) system. ESP32-based cards trigger high-visibility LEDs for physical product location.
- **Microservices Architecture**: Distributed system using .NET 8, Ocelot API Gateway, MongoDB, Redis, and RabbitMQ.
- **Inventory Management**: Advanced product tracking with:
  - Warehouse location addresses (e.g. Row A, Shelf 3).
  - Reorder threshold alerts ("Low Stock" tab).
  - Manufacturing & expiry date management.
  - **SLP Localization**: Real-time LED activation with dynamic countdown feedback.
- **Order Management**: Complete order lifecycle (New → Confirmed → In Preparation → Prepared / Cancelled):
  - HubManager creates orders and assigns Hub Agents.
  - HubAgent views assigned orders using a **Premium Preparation Sheet**, locates products physically via SLP, and marks orders as prepared.
  - Prices displayed in **Tunisian Dinar (DT)**.
- **Premium UI Harmonization**: Shared design system across all management modules featuring vibrant colors, glassmorphism elements, and professional micro-animations.
- **Event-Driven Sync**: Asynchronous stock synchronization between Product and Order services via MassTransit (RabbitMQ).
- **NeoGest Branding**: Custom logo displayed in browser tab, login form, and navbar.

---

## 🏗️ Architecture

```
[Angular SPA] ←→ [Ocelot API Gateway :5200]
                          │
          ┌───────────────┼───────────────┐
          ▼               ▼               ▼
  [UserOrchestration  [ProductService  [OrderService
      :5219]              :5000]          :5001]
   (MongoDB)           (MongoDB)        (MongoDB)
                          │               │
                    [RabbitMQ / MassTransit Events]
                          │
                       [Redis Cache]
                          │
                   [SLP Hardware (ESP32)]
```

### Services

| Service | Port | Role |
|---|---|---|
| **Ocelot API Gateway** | `:5200` | Routing, Auth (JWT) |
| **UserOrchestration** | `:5219` | Identity, RBAC, Attendance |
| **ProductService** | `:5000` | Inventory master & SLP Trigger |
| **OrderService** | `:5001` | Order lifecycle |

### Hardware (SLP & SGP)

- **SGP Reader**: ESP32 with **16x2 LCD** for employee clock-in/out.
- **SLP Picker**: Distributed ESP32 cards driving LEDs to highlight physical product locations (Full API integration).
- **Feedback**: Integrated **10-second countdown** on the UI to match physical LED duration.

---

## 👥 User Roles

| Role | Capabilities |
|---|---|
| **Admin** | Manage users, assign RFID badges, manage roles |
| **HubManager** | Manage products, configure SLP (IP/Pin), create orders, assign Hub Agents |
| **HubAgent** | View preparation sheets, **activate physical SLP LEDs**, mark orders as prepared |

---

## 🔄 Business Flows

### Attendance Flow
1. Admin creates employee accounts and assigns RFID badges via web dashboard.
2. Employee scans badge on SGP reader → LCD shows welcome/goodbye message.
3. Attendance status updates in real-time on the dashboard.

### Inventory Flow
1. HubManager adds products with warehouse address, reorder threshold, and SLP configuration.
2. Products flagged as **Low Stock** appear in a dedicated tab.
3. "Locate" button triggers real LED signal + **10s countdown** on the dashboard.

### Order Flow
1. HubManager creates order (client info + product list with quantities).
2. Order confirmed → HubManager assigns a HubAgent with optional preparation note.
3. HubAgent accesses a premium preparation sheet, locates products physically via SLP, and marks it as **Prepared**.
4. All prices displayed in **DT (Tunisian Dinar)**.

---

## 🛠️ Setup & Installation

### Prerequisites
- **Docker** or local: **MongoDB**, **Redis**, **RabbitMQ** (default ports)
- **.NET 8.0 SDK**
- **Node.js LTS** (v18+)

### 1. Backend Services

```bash
# From each service directory:
dotnet run
```

Start all four: `ApiGateway`, `UserOrchestration`, `ProductService`, `OrderService`.

### 2. Frontend

```bash
cd Application/Frontend
npm install
ng serve
```

Open `http://localhost:4200`

### 3. Automatic Startup (Recommended)

```powershell
# PowerShell
.\run_neogest.ps1

# Bash
./run_neogest.sh
```

---

## 🔐 Default Access

| Role | Email (example) | Notes |
|---|---|---|
| Admin | admin@neogest.com | Created on first launch |
| HubManager | manager@neogest.com | Created via Admin panel |
| HubAgent | agent@neogest.com | Created via Admin panel |

---

*Developed as part of an Advanced Industrial Technologies Engineering final project (PFAII).*
*Specialise in Innovative Management Methods — NeoGest © 2025*
