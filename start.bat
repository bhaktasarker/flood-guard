@echo off
cd /d "%~dp0"
if not exist node_modules call npm.cmd install
if not exist "frontend flood guard\node_modules" call npm.cmd --prefix "frontend flood guard" install
if not exist "frontend flood guard\dist" call npm.cmd --prefix "frontend flood guard" run build
start "" http://localhost:5000
node "backend flood guard\index.js"
