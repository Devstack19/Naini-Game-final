#!/usr/bin/env bash
# Linux and macOS counterpart of build.ps1. Usage: ./build.sh [out.apk]      needs a JDK, ANDROID_HOME and npm ci
set -euo pipefail
cd "$(dirname "$0")"
out=${1:-build/Nainital-upgrade-debug.apk}; sdk=${ANDROID_HOME:?set ANDROID_HOME to an Android SDK}
bt=$(ls -d "$sdk"/build-tools/*/ | sort -V | tail -1); bt=${bt%/}
platform=$(ls -d "$sdk"/platforms/android-*/ | grep -E 'android-[0-9.]+/$' | sort -V | tail -1); jar=${platform}android.jar
api=$(basename "$platform" | sed -E 's/android-([0-9]+).*/\1/'); target=$(( api < 37 ? api : 37 )); src=app/src/main
echo "build-tools $(basename "$bt") | target API $target"
mkdir -p build/classes build/apk "$(dirname "$out")"
./node_modules/.bin/esbuild src/main.js --bundle --target=chrome74 --minify --legal-comments=inline --outfile=$src/assets/run.js
"$bt/aapt2" compile --dir $src/res -o build/res.zip
sed 's/<manifest /<manifest package="in.lakerun" /' $src/AndroidManifest.xml > build/AndroidManifest.xml
"$bt/aapt2" link --min-sdk-version 29 --target-sdk-version "$target" -I "$jar" --manifest build/AndroidManifest.xml -A $src/assets -o build/base.apk build/res.zip
javac -source 8 -target 8 -bootclasspath "$jar" -d build/classes $src/java/in/lakerun/Main.java
"$bt/d8" --lib "$jar" --min-api 29 --output build/apk $(find build/classes -name '*.class')
jar uf build/base.apk -C build/apk classes.dex
"$bt/zipalign" -f 4 build/base.apk build/aligned.apk
# A throwaway debug key, kept in build/ and never committed.
[ -f build/debug.jks ] || keytool -genkeypair -alias androiddebugkey -keyalg RSA -keystore build/debug.jks -storepass android -keypass android -dname 'CN=Android Debug,O=Android,C=US' -validity 10000
"$bt/apksigner" sign --ks build/debug.jks --ks-pass pass:android --out "$out" build/aligned.apk
"$bt/apksigner" verify --verbose "$out" | head -5
