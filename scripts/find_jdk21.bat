@echo off
for /f "delims=" %%I in ('where /r C:\ java.exe 2^>nul ^| findstr /I "jdk-21"') do (
  set "JPATH=%%~dpI"
  rem strip trailing \bin\
  setlocal enabledelayedexpansion
  set "TMP=!JPATH:~0,-4!"
  endlocal & set "JROOT=%TMP%"
  echo FOUND JDK ROOT: %JROOT%
  if exist "%JROOT%\bin\java.exe" (
    echo JAVA EXISTS at %JROOT%\bin\java.exe
    exit /b 0
  ) else (
    echo NO JAVA EXE at %JROOT%\bin\java.exe
    exit /b 2
  )
)
echo JDK-21 not found
exit /b 1
