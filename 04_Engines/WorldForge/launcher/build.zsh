#!/bin/zsh
set -euo pipefail
cd -- "${0:A:h}/.."
game="$PWD/dist/index.html"
destination="${1:-$HOME/Desktop/Frontier Ground.app}"
[[ -f "$game" ]] || { print -u2 'Build WorldShell before building the launcher.'; exit 1; }
[[ ! -e "$destination" ]] || { print -u2 "A launcher already exists at $destination"; exit 1; }
stage="$(mktemp -d)"
trap 'rm -rf -- "$stage"' EXIT
app="$stage/Frontier Ground.app"
mkdir -p "$app/Contents/MacOS" "$app/Contents/Resources"
node launcher/make-icon.mjs "$stage/FrontierGround.iconset"
/usr/bin/iconutil -c icns "$stage/FrontierGround.iconset" -o "$app/Contents/Resources/FrontierGround.icns"
/usr/bin/swiftc -O launcher/FrontierGround.swift -o "$app/Contents/MacOS/FrontierGround"
/usr/bin/python3 - "$app/Contents/Info.plist" "$game" <<'PY'
import plistlib
import sys

plist={
    "CFBundleDevelopmentRegion": "en",
    "CFBundleDisplayName": "Frontier Ground",
    "CFBundleName": "Frontier Ground",
    "CFBundleIdentifier": "com.barrosworks.frontierground.launcher",
    "CFBundlePackageType": "APPL",
    "CFBundleExecutable": "FrontierGround",
    "CFBundleIconFile": "FrontierGround.icns",
    "CFBundleShortVersionString": "1.0",
    "CFBundleVersion": "1",
    "LSUIElement": True,
    "NSHighResolutionCapable": True,
    "FrontierGroundPath": sys.argv[2],
}
with open(sys.argv[1],"wb") as target:
    plistlib.dump(plist,target)
PY
/usr/bin/codesign --force --sign - "$app"
mv -- "$app" "$destination"
print -r -- "$destination"
