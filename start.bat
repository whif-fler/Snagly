@echo off
cd /d "%~dp0"
title Snagly - local playlist downloader
where node >nul 2>nul
if errorlevel 1 (
  echo Node.js is required. Install Node.js 22.13 or newer from https://nodejs.org/
  echo then run this file again.
  pause
  exit /b 1
)
if exist "tools\yt-dlp.exe" if exist "tools\ffmpeg.exe" goto run
where yt-dlp >nul 2>nul
if errorlevel 1 goto offer_tools
where ffmpeg >nul 2>nul
if errorlevel 1 goto offer_tools
goto run

:offer_tools
echo Downloader tools are missing.
choice /C YN /M "Download yt-dlp and FFmpeg now"
if errorlevel 2 goto run
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0scripts\setup-local-tools.ps1"
if errorlevel 1 (
  echo.
  echo Tool setup failed. Fix the error above, then run start.bat again.
  pause
  exit /b 1
)

:run
node server.js
echo.
echo Snagly stopped.
pause
