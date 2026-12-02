@echo off
setlocal
cd /d "%~dp0"
title SafeRoutePlus
if not exist ".next\BUILD_ID" (
  echo Preparing SafeRoutePlus for the first launch...
  call npm.cmd run build
  if errorlevel 1 (
    echo Build failed. Check Node.js and npm, then try again.
    pause
    exit /b 1
  )
)
start "SafeRoutePlus" cmd /c "timeout /t 3 /nobreak >nul ^& start http://localhost:3000"
echo SafeRoutePlus is starting. Keep this window open while you use the app.
call npm.cmd start
pause
