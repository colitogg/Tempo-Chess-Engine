@echo off
cd /d "%~dp0"
if not exist "TempoNext.exe" (
 echo TempoNext.exe is missing. Extract the complete ZIP before running Connect.
 pause
 exit /b 1
)
if not exist "TempoBridge.exe" goto failed
powershell.exe -NoProfile -Command "$ErrorActionPreference='Stop'; $p=(Resolve-Path -LiteralPath '.\\TempoBridge.exe').Path; $manifest=@{name='local.tempo.solo';description='Tempo Next Overlay';path=$p;type='stdio';allowed_origins=@('chrome-extension://ihcloifiiilgmkiljppjalpknpniaaeb/')}; [IO.File]::WriteAllText((Join-Path $pwd.Path 'host.json'),($manifest | ConvertTo-Json),(New-Object System.Text.UTF8Encoding($false)))"
if errorlevel 1 goto failed
reg add "HKCU\Software\Google\Chrome\NativeMessagingHosts\local.tempo.solo" /ve /t REG_SZ /d "%CD%\host.json" /f || goto failed
reg add "HKCU\Software\Microsoft\Edge\NativeMessagingHosts\local.tempo.solo" /ve /t REG_SZ /d "%CD%\host.json" /f || goto failed
echo Tempo Next Overlay registered for Chrome and Edge. Load the Extension folder.
pause
exit /b 0
:failed
echo Could not register Tempo Next Overlay.
pause
