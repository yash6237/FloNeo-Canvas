@echo off
title Canvas - dev
cd /d "%~dp0"
echo Starting Canvas (API + web)...
echo Frontend: http://localhost:5173
echo API:      http://127.0.0.1:3001
echo.
call npm run dev
pause
