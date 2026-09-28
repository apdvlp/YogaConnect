@echo off
echo ==========================================================
echo   Starting YogaConnect Backend (Django API on 0.0.0.0:8000)
echo ==========================================================
cd /d "%~dp0backend"
python manage.py runserver 0.0.0.0:8000
pause
