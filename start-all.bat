@echo off
title ReConnect-21 Full-Stack Launcher
echo Starting ReConnect-21 Backend (port 5000)...
start "ReConnect-21 Backend" cmd /k "cd /d %~dp0backend && npm start"
echo Starting ReConnect-21 React Frontend (port 5173)...
start "ReConnect-21 Frontend" cmd /k "cd /d %~dp0frontend && npm run dev"
echo Both servers started! Open http://localhost:5173 in your browser.
