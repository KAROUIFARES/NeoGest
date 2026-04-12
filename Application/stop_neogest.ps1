# NeoGest — Shutdown PowerShell Script
Write-Host "Stopping NeoGest Ecosystem..." -ForegroundColor Cyan

# Kill dotnet processes (Backend)
Write-Host "Stopping Backend services (dotnet)..." -ForegroundColor Yellow
$dotnetProcs = Get-Process -Name dotnet -ErrorAction SilentlyContinue
if ($dotnetProcs) {
    $dotnetProcs | Stop-Process -Force
    Write-Host "Stopped $($dotnetProcs.Count) dotnet processes." -ForegroundColor Green
} else {
    Write-Host "No dotnet processes found." -ForegroundColor Gray
}

# Kill node processes (Frontend)
Write-Host "Stopping Frontend services (node)..." -ForegroundColor Yellow
$nodeProcs = Get-Process -Name node -ErrorAction SilentlyContinue
if ($nodeProcs) {
    $nodeProcs | Stop-Process -Force
    Write-Host "Stopped $($nodeProcs.Count) node processes." -ForegroundColor Green
} else {
    Write-Host "No node processes found." -ForegroundColor Gray
}

# Kill Roslyn compiler
Get-Process -Name VBCSCompiler -ErrorAction SilentlyContinue | Stop-Process -Force

Write-Host "`nAll services have been terminated." -ForegroundColor Green
