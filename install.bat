@echo off
setlocal

echo =========================================
echo Checking system dependencies...
echo =========================================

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
cd /d "%USERPROFILE%\Desktop"
if not exist cogninudge (
    echo Cloning Repo...
    git clone https://github.com/VikranthMaster/cogninudge
) else (
    echo [OK] cogninudge repository already exists.
)

echo.
echo Installing project dependencies...
cd cogninudge


call npm install

cd cogninudge-scoring-service
call pip install -r requirements.txt
cd ..

echo.
echo Starting Background Services...
start "CogniNudge Backend" cmd /k "cd /d %USERPROFILE%\Desktop\cogninudge\cogninudge-scoring-service && uvicorn main:app --host 0.0.0.0 --port 8000 --reload"
start "CogniNudge Frontend" cmd /k "cd /d %USERPROFILE%\Desktop\cogninudge && npm run dev"

echo.
echo Setup complete! Terminals have been opened for your Frontend and Backend.
exit