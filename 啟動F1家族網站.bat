@echo off
chcp 65001 >nul
cd /d "%~dp0"
echo ============================================
echo   F1 FAMILY 2027 正在啟動本機伺服器 (無快取模式)...
echo   網址：http://localhost:8080/
echo   (請保持此視窗開啟，關閉視窗即停止網站)
echo ============================================
start "" "http://localhost:8080/?v=2027"
python server.py
pause
