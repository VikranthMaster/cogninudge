@echo off
setlocal enabledelayedexpansion

echo =========================================
echo Checking system dependencies...
echo =========================================

:: --- Detect the real Desktop path (handles OneDrive redirection) ---
if exist "%USERPROFILE%\OneDrive\Desktop" (
    set "DESKTOP=%USERPROFILE%\OneDrive\Desktop"
) else (
    set "DESKTOP=%USERPROFILE%\Desktop"
)
echo Using Desktop path: %DESKTOP%
echo.

where git >nul 2>nul
if %ERRORLEVEL% EQU 0 (
    echo [OK] Git is already installed.
) else (
    echo Installing Git...
    winget install --id Git.Git -e --accept-package-agreements --accept-source-agreements
)

where node >nul 2>nul
if %ERRORLEVEL% EQU 0 (
    echo [OK] Node.js is already installed.
) else (
    echo Installing Node.js LTS...
    winget install --id OpenJS.NodeJS.LTS -e --accept-package-agreements --accept-source-agreements
)

where python >nul 2>nul
if %ERRORLEVEL% EQU 0 (
    echo [OK] Python is already installed.
) else (
    echo Installing Python...
    winget install --id Python.Python.3.12 -e --accept-package-agreements --accept-source-agreements
)

where ollama >nul 2>nul
if %ERRORLEVEL% EQU 0 (
    echo [OK] Ollama is already installed.
) else (
    echo Installing Ollama...
    powershell -ExecutionPolicy Bypass -Command "irm https://ollama.com/install.ps1 | iex"
)

:wait_ollama
where ollama >nul 2>nul
if errorlevel 1 (
    timeout /t 2 >nul
    goto wait_ollama
)

echo.
echo Checking Qwen 2.5 7B model...
ollama list | findstr /i "qwen2.5:7b" >nul
if %ERRORLEVEL% EQU 0 (
    echo [OK] Model qwen2.5:7b is already pulled.
) else (
    echo Pulling Qwen 2.5 7B...
    ollama pull qwen2.5:7b
)

echo.
cd /d "%DESKTOP%"
if not exist cogninudge (
    echo Cloning Repo...
    git clone https://github.com/VikranthMaster/cogninudge
) else (
    echo [OK] cogninudge repository already exists. Pulling latest changes...
    cd /d "%DESKTOP%\cogninudge"
    git pull
    cd /d "%DESKTOP%"
)

echo.
echo Installing project dependencies...
cd /d "%DESKTOP%\cogninudge"
call npm install

cd /d "%DESKTOP%\cogninudge\cogninudge-scoring-service"
call pip install -r requirements.txt

echo.
echo Starting Background Services...
start "CogniNudge Backend" cmd /k "cd /d "%DESKTOP%\cogninudge\cogninudge-scoring-service" && uvicorn main:app --host 0.0.0.0 --port 8000 --reload"
start "CogniNudge Frontend" cmd /k "cd /d "%DESKTOP%\cogninudge" && npm run dev"

echo.
echo Setup complete! Terminals have been opened for your Frontend and Backend.
endlocal
exit