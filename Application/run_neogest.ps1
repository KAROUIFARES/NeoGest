# NeoGest — Startup PowerShell Script (Fixed)

Write-Host "NeoGest Ecosystem Startup..." -ForegroundColor Cyan

# Support functions to start in separate windows
function Start-InNewWindow {
    param($Title, $Command, $Cwd)
    Write-Host "Starting $Title..." -ForegroundColor Yellow
    Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$Cwd'; $Command"
}

# 1. User Orchestration Service
Start-InNewWindow "User Orchestration (5219)" "dotnet run" "Backend/NeoGest.Api/NeoGest.UserOrchestration"

# 2. API Gateway
Start-InNewWindow "API Gateway (5200)" "dotnet run" "Backend/NeoGest.Api/NeoGest.ApiGateWay"

# 3. Product Service (HubService)
Start-InNewWindow "Product Service (5000)" "dotnet run --urls=http://localhost:5000" "Backend/NeoGest.Api/NeoGest.HubService/NeoGest.ProductService"

# 4. Order Service (HubService)
Start-InNewWindow "Order Service (5001)" "dotnet run --urls=http://localhost:5001" "Backend/NeoGest.Api/NeoGest.HubService/NeoGest.OrderService"

# 5. Frontend
Start-InNewWindow "Frontend (4200)" "ng serve --host 0.0.0.0" "Frontend"

Write-Host "`nAll services are starting in separate windows." -ForegroundColor Green
Write-Host "Check the new terminal windows for live logs."
