param([string]$Out='Nainital.apk')
$ErrorActionPreference='Stop'
Set-Location $PSScriptRoot
$jdk=@('C:\Program Files\Android\Android Studio\jbr')+@(Get-ChildItem 'C:\Program Files\Eclipse Adoptium' -Directory -ErrorAction SilentlyContinue | Sort-Object Name | ForEach-Object FullName) | Where-Object {Test-Path "$_\bin\javac.exe"} | Select-Object -First 1
if (!$jdk) {throw 'No JDK found. Install Android Studio or Eclipse Temurin 17 or later.'}
$env:JAVA_HOME=$jdk
$sdk="$HOME\AppData\Local\Android\Sdk"
$bt=(Get-ChildItem "$sdk/build-tools" -Directory | Where-Object {$_.Name -match '^\d+(\.\d+)+$'} | Sort-Object {[version]$_.Name} | Select-Object -Last 1).FullName
# API 37 when installed, otherwise the newest platform present
$platform=Get-ChildItem "$sdk/platforms" -Directory | Where-Object {$_.Name -match '^android-\d+(\.\d+)?$' -and (Test-Path "$($_.FullName)/android.jar")} | Sort-Object {[double]$_.Name.Substring(8)} | Select-Object -Last 1
if (!$bt -or !$platform) {throw "Android build-tools or platform missing in $sdk"}
$jar="$($platform.FullName)/android.jar"
$target=[string][math]::Min(37,[math]::Floor([double]$platform.Name.Substring(8)))
Write-Host "JDK $jdk | build-tools $bt | target API $target"
$env:Path="$env:JAVA_HOME\bin;$env:Path"
function Invoke-GameTool($exe,[string[]]$params){
 & $exe @params
 if ($LASTEXITCODE) {throw "Build failed in $exe"}
}
$src='app/src/main'
New-Item -ItemType Directory -Force -Path build,build/classes,build/apk | Out-Null
Invoke-GameTool './node_modules/.bin/esbuild.cmd' @('src/main.js','--bundle','--target=chrome74','--minify','--legal-comments=inline',"--outfile=$src/assets/run.js")
Invoke-GameTool "$bt/aapt2.exe" @('compile','--dir',"$src/res",'-o','build/res.zip')
(Get-Content "$src/AndroidManifest.xml" -Raw).Replace('<manifest ', '<manifest package="in.lakerun" ') | Set-Content build/AndroidManifest.xml -Encoding utf8
Invoke-GameTool "$bt/aapt2.exe" @('link','--min-sdk-version','29','--target-sdk-version',$target,'-I',$jar,'--manifest','build/AndroidManifest.xml','-A',"$src/assets",'-o','build/base.apk','build/res.zip')
Invoke-GameTool javac @('-source','8','-target','8','-bootclasspath',$jar,'-d','build/classes',"$src/java/in/lakerun/Main.java")
$classes=(Get-ChildItem build/classes -Recurse -Filter *.class).FullName
Invoke-GameTool "$bt/d8.bat" (@('--lib',$jar,'--min-api','29','--output','build/apk')+$classes)
Invoke-GameTool jar @('uf','build/base.apk','-C','build/apk','classes.dex')
Invoke-GameTool "$bt/zipalign.exe" @('-f','4','build/base.apk','build/aligned.apk')
if (!(Test-Path 'build/debug.jks')){Invoke-GameTool keytool @('-genkeypair','-alias','androiddebugkey','-keyalg','RSA','-keystore','build/debug.jks','-storepass','android','-keypass','android','-dname','CN=Android Debug,O=Android,C=US','-validity','10000')}
Invoke-GameTool "$bt/apksigner.bat" @('sign','--ks','build/debug.jks','--ks-pass','pass:android','--out',$Out,'build/aligned.apk')
Invoke-GameTool "$bt/apksigner.bat" @('verify','--verbose',$Out)



