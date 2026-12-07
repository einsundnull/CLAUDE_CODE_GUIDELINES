
@echo off
title Acer Lid Switch

echo ==========================
echo       ACER LID SWITCH
echo ==========================
echo.
echo 1 - Laptop beim Zuklappen eingeschaltet lassen
echo 2 - Laptop beim Zuklappen in Standby versetzen
echo.

choice /C 12 /N /M "Bitte Modus waehlen: "

if errorlevel 2 goto SLEEP
if errorlevel 1 goto NOTHING

:NOTHING
powercfg /setacvalueindex SCHEME_CURRENT SUB_BUTTONS LIDACTION 0
powercfg /setdcvalueindex SCHEME_CURRENT SUB_BUTTONS LIDACTION 0
goto APPLY

:SLEEP
powercfg /setacvalueindex SCHEME_CURRENT SUB_BUTTONS LIDACTION 1
powercfg /setdcvalueindex SCHEME_CURRENT SUB_BUTTONS LIDACTION 1
goto APPLY

:APPLY
powercfg /setactive SCHEME_CURRENT
echo.
echo Einstellung erfolgreich geaendert!
timeout /t 3
exit
