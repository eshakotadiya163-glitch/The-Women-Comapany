@echo off
echo.
echo ============================================================
echo   THE WOMEN COMPANY - Firebase Setup Guide
echo ============================================================
echo.
echo STEP 1: Go to https://console.firebase.google.com/
echo.
echo STEP 2: Create a project (or select existing one)
echo.
echo STEP 3: Enable Phone Authentication
echo   - Click "Authentication" in left sidebar
echo   - Click "Sign-in method" tab
echo   - Click "Phone" and toggle ENABLE
echo   - Click Save
echo.
echo STEP 4: Get Web App Config (for frontend)
echo   - Click gear icon (Project Settings)
echo   - Click "General" tab
echo   - Scroll down to "Your apps"
echo   - Click the Web icon (</>) 
echo   - Register app name: "The Women Company"
echo   - Copy the firebaseConfig values
echo   - Paste them into: frontend\.env
echo.
echo STEP 5: Get Service Account Key (for backend)
echo   - Click gear icon (Project Settings)
echo   - Click "Service accounts" tab
echo   - Click "Generate new private key"
echo   - Save the downloaded JSON file as:
echo     backend\config\serviceAccountKey.json
echo.
echo STEP 6: Restart the server: npm run dev
echo.
echo ============================================================
echo   FILES TO FILL IN:
echo ============================================================
echo.
echo   frontend\.env  (VITE_FIREBASE_* variables)
echo   OR
echo   backend\config\serviceAccountKey.json (downloaded JSON)
echo.
pause
