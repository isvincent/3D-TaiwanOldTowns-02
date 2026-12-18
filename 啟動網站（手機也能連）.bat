@echo off
chcp 65001 >nul
cd /d "%~dp0"
where node >nul 2>nul
if errorlevel 1 (
  echo 需要先安裝 Node.js: https://nodejs.org/
  pause
  exit /b 1
)
if not exist "dist\index.html" (
  if not exist "node_modules" call npm install
  call npm run build
)
node server.mjs --open --lan %*
pause
