#!/bin/zsh
set -euo pipefail
cd -- "${0:A:h}/.."
game="${PWD:h}/PocketForge/dist/Lanternwood.html"
destination="${1:-$HOME/Desktop/Lanternwood.app}"
[[ -f "$game" ]] || { print -u2 'Build PocketForge before building the launcher.'; exit 1; }
[[ ! -e "$destination" ]] || { print -u2 "A launcher already exists at $destination"; exit 1; }
stage="$(mktemp -d)"
trap 'rm -rf -- "$stage"' EXIT
app="$stage/Lanternwood.app"
mkdir -p "$app/Contents/MacOS" "$app/Contents/Resources"
node lantern-launcher/make-icon.mjs "$stage/Lanternwood.iconset"
/usr/bin/iconutil -c icns "$stage/Lanternwood.iconset" -o "$app/Contents/Resources/Lanternwood.icns"
/usr/bin/swiftc -O lantern-launcher/Lanternwood.swift -o "$app/Contents/MacOS/Lanternwood"
/usr/bin/python3 - "$app/Contents/Info.plist" "$game" <<'PY'
import plistlib
import sys

plist={
    "CFBundleDevelopmentRegion": "en",
    "CFBundleDisplayName": "Lanternwood",
    "CFBundleName": "Lanternwood",
    "CFBundleIdentifier": "com.barrosworks.lanternwood.launcher",
    "CFBundlePackageType": "APPL",
    "CFBundleExecutable": "Lanternwood",
    "CFBundleIconFile": "Lanternwood.icns",
    "CFBundleShortVersionString": "1.0",
    "CFBundleVersion": "1",
    "LSUIElement": True,
    "NSHighResolutionCapable": True,
    "LanternwoodPath": sys.argv[2],
}
with open(sys.argv[1],"wb") as target:
    plistlib.dump(plist,target)
PY
/usr/bin/codesign --force --sign - "$app"
mv -- "$app" "$destination"
print -r -- "$destination"
