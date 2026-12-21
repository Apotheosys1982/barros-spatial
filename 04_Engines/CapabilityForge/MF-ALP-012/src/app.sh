#!/bin/bash
set -eu
dest="$HOME/Desktop/ALPINE.app"
out="$dest/Contents/Resources"
test -f "$out/Scripts/main.scpt"
for f in web/*.jpg web/*.mp4 web/*.js web/*.html web/*.png web/*.txt; do cp "$f" "$out/";done
cp local/Game.icns "$out/applet.icns"
/usr/libexec/PlistBuddy -c 'Delete :CFBundleIconName' "$dest/Contents/Info.plist" 2>/dev/null || true
/usr/libexec/PlistBuddy -c 'Set :CFBundleIconFile applet' "$dest/Contents/Info.plist"
codesign --force --sign - "$dest"
codesign --verify --strict "$dest"
touch "$dest"
open "$dest"
