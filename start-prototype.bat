@echo off
rem Starts ROV Detect (Detection reDesign) prototype.
where node >nul 2>nul || (echo Node.js is not installed. Install it from https://nodejs.org and run this again. & pause & exit /b 1)
cd /d "%~dp0"
if not exist "node_modules" (call npm install) || (echo npm install failed. & pause & exit /b 1)
if not exist "dist\index.html" (call npm run build) || (echo Building the prototype failed. & pause & exit /b 1)
start "" http://127.0.0.1:5610/
call npx vite preview --host 127.0.0.1 --port 5610
pause
