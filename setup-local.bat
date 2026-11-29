@echo off
cd /d "%~dp0"
title Snagly - install local tools
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0scripts\setup-local-tools.ps1"
echo.
pause
