@echo off
reg delete "HKCU\Software\Google\Chrome\NativeMessagingHosts\local.tempo.solo" /f
reg delete "HKCU\Software\Microsoft\Edge\NativeMessagingHosts\local.tempo.solo" /f
pause
