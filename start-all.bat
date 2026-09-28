@echo off
echo ==========================================================
echo   Starting YogaConnect Full-Stack Environment
echo ==========================================================
echo 1. Starting Backend API on http://127.0.0.1:8000 ...
start "YogaConnect Backend API (Port 8000)" cmd /k "cd /d %~dp0backend && ..\.venv\Scripts\python.exe manage.py runserver 0.0.0.0:8000"

echo 2. Starting Frontend Web App on http://localhost:5173 ...
start "YogaConnect Frontend (Port 5173)" cmd /k "cd /d %~dp0frontend && npm run dev"

echo 3. Starting Admin Portal on http://localhost:5174 ...
start "YogaConnect Admin (Port 5174)" cmd /k "cd /d %~dp0admin-frontend && npm run dev"

echo ==========================================================
echo   All 3 services have been launched in separate windows!
echo   - Web App:       http://localhost:5173
echo   - Admin Panel:   http://localhost:5174
echo   - API & Admin:   http://127.0.0.1:8000/api/
echo ==========================================================
pause
