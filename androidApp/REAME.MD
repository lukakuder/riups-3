// Runnite to sam da dajte prave emulator id-je da bo stable connection

$adb = "$env:LOCALAPPDATA\Android\Sdk\platform-tools\adb.exe"
& $adb devices
& $adb -s emulator-5554 reverse tcp:8080 tcp:8080
& $adb -s emulator-5556 reverse tcp:8080 tcp:8080
& $adb -s emulator-5558 reverse tcp:8080 tcp:8080
& $adb -s emulator-5560 reverse tcp:8080 tcp:8080