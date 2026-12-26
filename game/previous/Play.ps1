$ErrorActionPreference='Stop'
$sdk=Join-Path $env:LOCALAPPDATA 'Android\Sdk'
$adb=Join-Path $sdk 'platform-tools\adb.exe'
$emulator=Join-Path $sdk 'emulator\emulator.exe'
$profile='Medium_Phone_API_37.0'
function Find-NainiEmulator {
 foreach ($row in (& $adb devices)) {
  if ($row -match '^(emulator-\d+)\s+device') {
   $serial=$Matches[1]
   if (((& $adb -s $serial emu avd name) | ForEach-Object { $_.Trim() }) -contains $profile) {return $serial}
  }
 }
}
$device=Find-NainiEmulator
if (!$device) {
 Start-Process -FilePath $emulator -ArgumentList @('-avd',$profile,'-gpu','host','-no-snapshot-save')
 foreach ($attempt in 1..90) {
  Start-Sleep -Seconds 2
  $device=Find-NainiEmulator
  if ($device) {break}
 }
}
if (!$device) {throw 'Could not find the Medium Phone API 37.0 emulator.'}
foreach ($attempt in 1..90) {
 if ((& $adb -s $device shell getprop sys.boot_completed) -eq '1') {break}
 Start-Sleep -Seconds 2
}
if (!(& $adb -s $device shell pm path in.lakerun)) {
 & $adb -s $device install (Join-Path $PSScriptRoot 'NainiRun.apk')
 if ($LASTEXITCODE) {throw 'Installation failed.'}
}
& $adb -s $device shell am start -W -n in.lakerun/.Main

