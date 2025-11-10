@echo off
REM Student Management System - Simple Startup Script for Windows
REM Double-click this file to start both backend and frontend

title Student Management System - Startup

color 0B
echo ========================================
echo Student Management System
echo ========================================
echo.
echo This will start:
echo   - Backend Server (http://localhost:8080)
echo   - Frontend Server (http://localhost:3000)
echo.
echo Make sure MySQL is running!
echo.
pause

echo.
echo Starting Backend Server...
echo.

REM Start backend in a new window
start "Backend - Spring Boot" cmd /c "cd backend && mvnw.cmd spring-boot:run"

echo Backend starting...
echo Waiting 15 seconds for backend to initialize...
timeout /t 15 /nobreak

echo.
echo Starting Frontend Server...
echo.

REM Check if node_modules exists
if not exist "node_modules" (
    echo Installing dependencies (first time only)...
    call npm install
)

REM Start frontend in a new window
start "Frontend - Next.js" cmd /c "npm run dev"

echo.
echo ========================================
echo System Started!
echo ========================================
echo.
echo Backend:  http://localhost:8080
echo Frontend: http://localhost:3000
echo.
echo Test Credentials:
echo   Admin:   admin / password123
echo   Faculty: dr.kumar / password123
echo   Student: john.doe / password123
echo.
echo Opening browser...
timeout /t 3 /nobreak

REM Open browser
start http://localhost:3000

echo.
echo Both servers are running in separate windows.
echo Close those windows to stop the servers.
echo.
pause
