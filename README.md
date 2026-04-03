# NeoGest — Smart Warehouse & Attendance Management

NeoGest is an integrated management platform (WMS/ERP) featuring real-time RFID attendance tracking, product monitoring, and a microservices-based architecture.

## 🚀 Key Features

- **Real-time Attendance**: Automated check-in/out via RFID badges with **LCD v2.0 feedback**.
- **Interactive Dashboards**: Role-specific dashboards (Admin & HubManager) with live statistics and attendance rates.
- **Hardware Integration (SGP)**: ESP32-based RFID reader with 16x2 LCD for live status, check-in confirmation, and server messages.
- **Microservices Architecture**: Scalable backend using .NET 8, Ocelot Gateway, and MongoDB.
- **User & Role Management**: Complete control over permissions, account status, and RFID badge assignment.
- **Product Tracking**: Warehouse inventory management with physical location LED signaling.
- **Modern UI**: Built with Angular 18, PrimeNG, and Tailwind CSS.

## 🏗️ Architecture

1.  **Frontend (Angular)**: Communicates with the API Gateway (`localhost:5200`).
2.  **Backend (.NET 8 Microservices)**:
    - **ApiGateWay** (`:5200`): Routing and auth gateway.
    - **UserOrchestration** (`:5219`): Auth, Attendance, and User data (MongoDB).
    - **ProductService** (`:5000`): Inventory management.
    - **HubService** (`:5003`): Warehouse structure.
3.  **Hardware (SGP/ESP32)**: RFID reader with **16x2 LCD** and LED status indicators.

## 🛠️ Hardware Setup (SGP v2.0)

### 1. Components
- ESP32 DevKit V1
- MFRC522 RFID Reader
- 16x2 LCD Display (Parallel 4-bit)
- LEDs (Green/Red)

### 2. Wiring Diagram
| Component | LCD Pin | ESP32 Pin |
| :--- | :--- | :--- |
| **RFID** | RST/SDA | 26 / 13 |
| **LCD** | RS/E | 32 / 33 |
| **LCD Data**| D4/D5/D6/D7| 18/19/21/22 |
| **LEDs** | Green/Red | 4 / 16 |

### 3. ESP32 Firmware
1. Open `Embarquée/SGP/SGP_Code/SGP_Code.ino` in Arduino IDE.
2. Ensure you have the `LiquidCrystal` and `MFRC522` libraries installed.
3. Update WiFi credentials (`ssid`, `password`) and `apiGatewayUrl`.
4. Upload to the ESP32.

## 🔄 Business Flow

1.  **RFID Assignment**: Admin puts SGP in "Assignment Mode" via the web dashboard. Scanning a badge links it to an employee.
2.  **Clocking In**: Employees scan their badge on the SGP read. The **LCD** displays a personalized welcome message (ex: "Bienvenue Nawara") following success.
3.  **Real-time Monitoring**: Attendance metrics and present employee lists are updated instantly on the Admin Dashboard.

---
*Developed for advanced industrial technologies engineering.*
