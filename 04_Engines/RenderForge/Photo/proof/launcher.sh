#!/bin/sh
set -eu
cd "$(dirname "$0")/.."
shasum -a 256 -c proof/freeze.sha
name="Solace — Arroyo.app"
app="$HOME/Applications/$name"
test ! -e "$app"
test ! -e "$HOME/Desktop/$name"
mkdir -p "$app/Contents/MacOS" "$app/Contents/Resources"
cp -c Arroyo.html "$app/Contents/Resources/Arroyo.html"
cmp Arroyo.html "$app/Contents/Resources/Arroyo.html"
cp "$HOME/Desktop/Solace — Solstice.app/Contents/Resources/applet.icns" "$app/Contents/Resources/Arroyo.icns"
clang -fno-modules -Os -framework Cocoa -o "$app/Contents/MacOS/Arroyo" proof/open.m
python3 - "$app" <<'PY'
import sys,plistlib
with open(sys.argv[1]+'/Contents/Info.plist','wb') as f:plistlib.dump(dict(CFBundleIdentifier='com.barros.spatial.Arroyo12',CFBundleExecutable='Arroyo',CFBundleName='Solace — Arroyo',CFBundlePackageType='APPL',CFBundleIconFile='Arroyo.icns',CFBundleVersion='12',LSUIElement=True),f)
PY
codesign --force --sign - "$app"
codesign --verify --strict --verbose=2 "$app"
ln -s "$app" "$HOME/Desktop/$name"
