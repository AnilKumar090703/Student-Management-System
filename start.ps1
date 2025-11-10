#!/usr/bin/env pwsh
# Student Management System - Startup Script
# This script starts both backend and frontend servers

Write-Host "========================================" -ForegroundColor Cyan
Write-Host "Student Management System - Startup" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

# Function to check if a command exists
function Test-Command {
    param($Command)
    try {
        if (Get-Command $Command -ErrorAction Stop) {
            return $true
        }
    }
    catch {
        return $false
    }
}

# Check prerequisites
Write-Host "Checking prerequisites..." -ForegroundColor Yellow

$allGood = $true

# Check Java
if (Test-Command "java") {
    $javaVersion = java -version 2>&1 | Select-String "version" | ForEach-Object { $_ -replace '.*version "([^"]+)".*', '$1' }
    Write-Host "[OK] Java found: $javaVersion" -ForegroundColor Green
} else {
    Write-Host "[ERROR] Java not found. Please install Java 17 or higher." -ForegroundColor Red
    $allGood = $false
}

# Check Maven
if (Test-Command "mvn") {
    $mavenVersion = mvn -v 2>&1 | Select-String "Apache Maven" | Select-Object -First 1
    Write-Host "[OK] Maven found: $mavenVersion" -ForegroundColor Green
} elseif (Test-Path "backend/mvnw.cmd") {
    Write-Host "[OK] Maven wrapper found" -ForegroundColor Green
} else {
    Write-Host "[ERROR] Maven not found. Please install Maven or use the wrapper." -ForegroundColor Red
    $allGood = $false
}

# Check Node
if (Test-Command "node") {
    $nodeVersion = node --version
    Write-Host "[OK] Node.js found: $nodeVersion" -ForegroundColor Green
} else {
    Write-Host "[ERROR] Node.js not found. Please install Node.js 18 or higher." -ForegroundColor Red
    $allGood = $false
}

# Check npm/pnpm
if (Test-Command "npm") {
    $npmVersion = npm --version
    Write-Host "[OK] npm found: $npmVersion" -ForegroundColor Green
} elseif (Test-Command "pnpm") {
    Write-Host "[OK] pnpm found" -ForegroundColor Green
} else {
    Write-Host "[ERROR] npm/pnpm not found. Please install npm." -ForegroundColor Red
    $allGood = $false
}

if (-not $allGood) {
    Write-Host ""
    Write-Host "Please install missing prerequisites and try again." -ForegroundColor Red
    Write-Host "Press any key to exit..."
    $null = $Host.UI.RawUI.ReadKey("NoEcho,IncludeKeyDown")
    exit 1
}

Write-Host ""
Write-Host "All prerequisites satisfied!" -ForegroundColor Green
Write-Host ""

# Check if database is configured
$appPropsPath = "backend/src/main/resources/application.properties"
if (Test-Path $appPropsPath) {
    $dbConfig = Get-Content $appPropsPath | Select-String "spring.datasource"
    Write-Host "Database Configuration:" -ForegroundColor Yellow
    $dbConfig | ForEach-Object { Write-Host "  $_" -ForegroundColor Gray }
    Write-Host ""
} else {
    Write-Host "[WARNING] application.properties not found" -ForegroundColor Yellow
}

# Ask user confirmation
Write-Host "This will start:" -ForegroundColor Cyan
Write-Host "  1. Backend Server (Spring Boot) on http://localhost:8080" -ForegroundColor White
Write-Host "  2. Frontend Server (Next.js) on http://localhost:3000" -ForegroundColor White
Write-Host ""
Write-Host "Make sure MySQL is running and database is created!" -ForegroundColor Yellow
Write-Host ""
$response = Read-Host "Continue? (Y/n)"

if ($response -eq "n" -or $response -eq "N") {
    Write-Host "Startup cancelled." -ForegroundColor Yellow
    exit 0
}

Write-Host ""
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "Starting Servers..." -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

# Start Backend
Write-Host "[1/2] Starting Backend Server..." -ForegroundColor Green
Write-Host "This may take a moment on first run..." -ForegroundColor Gray

$backendJob = Start-Job -ScriptBlock {
    Set-Location $args[0]
    Set-Location backend
    if (Test-Path "mvnw.cmd") {
        & cmd /c "mvnw.cmd spring-boot:run"
    } else {
        mvn spring-boot:run
    }
} -ArgumentList (Get-Location).Path

Write-Host "Backend starting in background (Job ID: $($backendJob.Id))" -ForegroundColor Gray
Write-Host ""

# Wait a bit for backend to initialize
Write-Host "Waiting for backend to initialize..." -ForegroundColor Gray
Start-Sleep -Seconds 10

# Start Frontend
Write-Host "[2/2] Starting Frontend Server..." -ForegroundColor Green

# Check if node_modules exists
if (-not (Test-Path "node_modules")) {
    Write-Host "Installing dependencies (first time only)..." -ForegroundColor Yellow
    if (Test-Command "pnpm") {
        pnpm install
    } else {
        npm install
    }
}

$frontendJob = Start-Job -ScriptBlock {
    Set-Location $args[0]
    if (Get-Command "pnpm" -ErrorAction SilentlyContinue) {
        pnpm dev
    } else {
        npm run dev
    }
} -ArgumentList (Get-Location).Path

Write-Host "Frontend starting in background (Job ID: $($frontendJob.Id))" -ForegroundColor Gray
Write-Host ""

# Wait for servers to fully start
Write-Host "Waiting for servers to fully start..." -ForegroundColor Gray
Start-Sleep -Seconds 15

Write-Host ""
Write-Host "========================================" -ForegroundColor Green
Write-Host "System Started Successfully!" -ForegroundColor Green
Write-Host "========================================" -ForegroundColor Green
Write-Host ""
Write-Host "Backend:  http://localhost:8080" -ForegroundColor Cyan
Write-Host "Frontend: http://localhost:3000" -ForegroundColor Cyan
Write-Host ""
Write-Host "Test Credentials:" -ForegroundColor Yellow
Write-Host "  Admin:   admin / password123" -ForegroundColor White
Write-Host "  Faculty: dr.kumar / password123" -ForegroundColor White
Write-Host "  Student: john.doe / password123" -ForegroundColor White
Write-Host ""
Write-Host "Press CTRL+C to stop both servers" -ForegroundColor Yellow
Write-Host ""

# Open browser
Write-Host "Opening browser..." -ForegroundColor Gray
Start-Sleep -Seconds 2
Start-Process "http://localhost:3000"

# Keep script running and monitor jobs
try {
    Write-Host "Monitoring servers... (Press CTRL+C to stop)" -ForegroundColor Gray
    Write-Host ""
    
    while ($true) {
        # Check if jobs are still running
        $backendStatus = Get-Job -Id $backendJob.Id
        $frontendStatus = Get-Job -Id $frontendJob.Id
        
        if ($backendStatus.State -eq "Failed" -or $frontendStatus.State -eq "Failed") {
            Write-Host ""
            Write-Host "Error: One or more servers failed to start!" -ForegroundColor Red
            Write-Host ""
            Write-Host "Backend Status: $($backendStatus.State)" -ForegroundColor Yellow
            Write-Host "Frontend Status: $($frontendStatus.State)" -ForegroundColor Yellow
            Write-Host ""
            Write-Host "Check the logs above for errors." -ForegroundColor Yellow
            break
        }
        
        Start-Sleep -Seconds 5
    }
}
finally {
    # Cleanup on exit
    Write-Host ""
    Write-Host "Stopping servers..." -ForegroundColor Yellow
    
    Stop-Job -Id $backendJob.Id -ErrorAction SilentlyContinue
    Stop-Job -Id $frontendJob.Id -ErrorAction SilentlyContinue
    
    Remove-Job -Id $backendJob.Id -ErrorAction SilentlyContinue
    Remove-Job -Id $frontendJob.Id -ErrorAction SilentlyContinue
    
    Write-Host "Servers stopped." -ForegroundColor Green
    Write-Host ""
    Write-Host "Thank you for using Student Management System!" -ForegroundColor Cyan
}
