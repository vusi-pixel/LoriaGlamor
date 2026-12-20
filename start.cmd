@echo off
cd /d "%~dp0"
where node >nul 2>nul || (echo Node.js is not installed. Download it from https://nodejs.org, then try again. & pause & exit /b 1)
if not exist node_modules (echo Installing, first time only... & call npm install --no-fund || goto fail)
echo Building the site...
call npm run build || goto fail
start "" cmd /c "timeout /t 3 >nul & start http://localhost:3000"
echo.
echo Loria Glamor is running at http://localhost:3000  -  close this window to stop it.
call npm start
exit /b
:fail
echo Something went wrong. The message above says what.
pause
