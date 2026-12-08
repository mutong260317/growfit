@echo off
chcp 65001 >nul
cd /d "%~dp0"
echo.
echo ========================================================
echo   轻练 · GrowFit 本地服务已启动（同一 Wi-Fi 手机可直连）
echo ========================================================
echo.
echo   电脑本机打开:  http://127.0.0.1:8090/
for /f "tokens=2 delims=:" %%a in ('ipconfig ^| findstr /R /C:"IPv4.*: 192\.168\." /C:"IPv4.*: 10\." /C:"IPv4.*: 172\."') do (
  for /f "tokens=* delims= " %%b in ("%%a") do echo   手机浏览器打开: http://%%b:8090/
)
echo.
echo   提示: 手机浏览器打开后点「添加到主屏幕」，即可像小程序/App一样全屏使用！
echo   按 Ctrl+C 即可停止服务。
echo.
python -m http.server 8090
pause
