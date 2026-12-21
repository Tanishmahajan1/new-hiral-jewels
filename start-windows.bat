@echo off
cd /d "%~dp0"
title Hiral Jewels - Local Setup
where node >nul 2>nul
if errorlevel 1 (
  echo Node.js 22 LTS is required. Install it from https://nodejs.org then run this file again.
  pause
  exit /b 1
)
node scripts/setup-local.mjs
pause
