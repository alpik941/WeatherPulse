@echo off
REM Build helper: finds JDK 21 and runs Gradle wrapper
setlocal
cd /d "%~dp0"

REM Try to locate JDK 21 using helper script if available; it exports JROOT on success
if exist "..\scripts\find_jdk21.bat" (
	call "..\scripts\find_jdk21.bat"
	if %ERRORLEVEL%==0 if defined JROOT set "JAVA_HOME=%JROOT%"
) else (
	REM Fallback: honor existing JAVA_HOME; ensure it is JDK 21
	if not defined JAVA_HOME (
		echo JAVA_HOME not set and JDK 21 not auto-detected. Please install JDK 21 and set JAVA_HOME.
		echo Example: setx JAVA_HOME "C:\\Program Files\\Eclipse Adoptium\\jdk-21.0.x-hotspot"
		exit /b 1
	)
)

echo Using JAVA_HOME=%JAVA_HOME%
call gradlew.bat --version
call gradlew.bat assembleDebug --info
endlocal
