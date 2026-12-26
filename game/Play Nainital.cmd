@echo off
cd /d "%~dp0"
if not exist node_modules call npm ci
start "" http://localhost:5178
node tools\serve.cjs 5178
