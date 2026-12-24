@echo off
setlocal
cd /d "%~dp0"
set HOST=0.0.0.0
set PORT=8787
echo Use this only on a trusted private network. Close this window to stop sharing.
node multiplayer.cjs
if errorlevel 1 pause
