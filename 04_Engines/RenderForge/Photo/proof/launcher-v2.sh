#!/bin/sh
set -eu
cd "$(dirname "$0")/.."
shasum -a 256 -c proof/freeze.sha
app="$HOME/Desktop/Solace — Arroyo.app"
test ! -e "$app"
baseline="$HOME/Desktop/Solace — Solstice.app"
osacompile -o "$app" <<'SCRIPT'
on run
 set residence to (POSIX path of (path to me)) & "Contents/Resources/Arroyo.html"
 do shell script "/usr/bin/open -b com.google.Chrome " & quoted form of residence
end run
SCRIPT
plutil -replace CFBundleIdentifier -string com.barros.spatial.solace.arroyo.offline "$app/Contents/Info.plist"
cp -c Arroyo.html "$app/Contents/Resources/Arroyo.html"
cmp Arroyo.html "$app/Contents/Resources/Arroyo.html"
if [ -f "$baseline/Contents/Resources/applet.icns" ]; then
 cp "$baseline/Contents/Resources/applet.icns" "$app/Contents/Resources/applet.icns"
fi
codesign --force --sign - "$app"
codesign --verify --strict --verbose=2 "$app"
osadecompile "$app"
