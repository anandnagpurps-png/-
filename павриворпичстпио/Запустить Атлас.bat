@echo off
chcp 65001 >nul
setlocal
cd /d "%~dp0"

set "PORT=8765"
set "URL=http://127.0.0.1:%PORT%/"

where py >nul 2>nul
if not errorlevel 1 (
    start "" "%URL%"
    py -3 -m http.server %PORT% --bind 127.0.0.1
    goto :end
)

where python >nul 2>nul
if not errorlevel 1 (
    start "" "%URL%"
    python -m http.server %PORT% --bind 127.0.0.1
    goto :end
)

echo Python не найден.
echo Установи Python 3 с сайта https://www.python.org/downloads/
echo При установке включи пункт "Add Python to PATH".
pause

:end
endlocal
