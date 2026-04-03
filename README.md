# NeoGest — Smart Warehouse & Attendance Management

NeoGest is an integrated management platform (WMS/ERP) featuring real-time RFID attendance tracking, product monitoring, and a microservices-based architecture.

## 🚀 Key Features

- **Real-time Attendance**: Automated check-in/out via RFID badges (ESP32-SGP hardware).
- **Interactive Dashboards**: Role-specific dashboards (Admin & HubManager) with live statistics and attendance rates.
- **Microservices Architecture**: Scalable backend using .NET 8, Ocelot Gateway, and MongoDB.
- **User & Role Management**: Complete control over permissions, account status, and RFID badge assignment.
- **Product Tracking**: Warehouse inventory management with physical location LED signaling (SGP integration).
- **Modern UI**: Built with Angular 18, PrimeNG, and Tailwind CSS for a premium, responsive experience.

## 🏗️ Architecture

The NeoGest ecosystem consists of three main layers:

1.  **Frontend (Angular)**: Communicates with the API Gateway (`localhost:5200`).
2.  **Backend (.NET 8 Microservices)**:
    - **ApiGateWay** (`:5200`): Central routing and authentication.
    - **UserOrchestration** (`:5219`): User management, Attendance, and Auth (MongoDB).
    - **ProductService** (`:5000`): Inventory and Product management.
    - **HubService** (`:5003`): Warehouse structure management.
3.  **Hardware (SGP/ESP32)**: RFID reader system. Mark employees as "Present" before they can log in.

## 🛠️ Getting Started

### 1. Start the Backend
Run each microservice separately from the `Application/Backend/NeoGest.Api` directory:

```bash
# In separate terminals:
cd NeoGest.UserOrchestration && dotnet run
cd NeoGest.ProductService && dotnet run
cd NeoGest.HubService && dotnet run
cd NeoGest.ApiGateWay && dotnet run
```

### 2. Start the Frontend
```bash
cd Application/Frontend
npm install
npm run start
```
Access at `http://localhost:4200`.

### 3. ESP32 Setup (SGP)
1.  Connect ESP32 + MFRC522 (Standard SPI: RST=26, SDA=13).
2.  Open `Embarquée/SGP/SGP_Code/SGP_Code.ino` in Arduino IDE.
3.  Update WiFi credentials (`ssid`, `password`) and the `apiGatewayUrl`.
4.  Upload to the board.

## 🔄 Business Flow (Attendance & Auth)

1.  **Creation**: Admin creates an employee in the `Manage Users` section.
2.  **RFID Assignment**: Admin clicks `Assign RFID badge`, putting the SGP reader in "Assignment Mode". Scanning a card links it to the employee.
3.  **Clocking In**: Every morning, employees **MUST** scan their badge on the SGP reader. This marks them as `IsClockedIn` in the system.
4.  **Login**: Once clocked in, the employee can access the web platform. If they haven't scanned their badge, login is denied ("Attendance required").
5.  **Monitoring**: Managers can see real-time presence lists and attendance history on the Dashboard.

---
*Developed for advanced industrial technologies engineering.*
