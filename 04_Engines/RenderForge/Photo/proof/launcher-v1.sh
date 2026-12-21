#!/bin/sh
set -eu
cd "$(dirname "$0")/.."
shasum -a 256 -c proof/freeze.sha
app="$HOME/Desktop/Solace — Arroyo.app"
test ! -e "$app"
baseline="$HOME/Desktop/Solace — Solstice.app"
osacompile -o "$app" <<SCRIPT
on run
 set residence to "$PWD/Arroyo.html"
 try
   do shell script "/usr/bin/open -b com.google.Chrome " & quoted form of residence
 on error
   display alert "Solace — Arroyo" message "Check Google Chrome and the path " & residence as warning
 end try
end run
SCRIPT
plutil -replace CFBundleIdentifier -string com.barros.spatial.solace.arroyo "$app/Contents/Info.plist"
if [ -f "$baseline/Contents/Resources/applet.icns" ]; then
 cp "$baseline/Contents/Resources/applet.icns" "$app/Contents/Resources/applet.icns"
fi
codesign --force --sign - "$app"
codesign --verify --strict --verbose=2 "$app"
osadecompile "$app"
