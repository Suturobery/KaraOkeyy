@echo off
cd /d "%~dp0"
echo Keep this window open while singing. Close it to stop.
node scripts\online.mjs --open
if errorlevel 1 pause
