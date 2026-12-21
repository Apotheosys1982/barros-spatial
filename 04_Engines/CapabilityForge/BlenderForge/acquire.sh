#!/bin/zsh
set -eu
mkdir -p "${0:A:h}/local"
cd "${0:A:h}/local"
v=blender-4.5.18
image=$v-macos-arm64.dmg
host=https://download.blender.org/release/Blender4.5
curl --max-time 40 -fLsS "$host/$v.sha256" -o checksums
grep "$image$" checksums > selected.sha256
cmp ../blender.sha256 selected.sha256
cat selected.sha256
if [[ ! -f "$image" ]]; then
 curl --max-time 400 --retry 1 -fsSL "$host/$image" -o "$image.tmp"
 mv "$image.tmp" "$image"
fi
shasum -a 256 -c selected.sha256
mkdir -p volume
hdiutil attach -readonly -nobrowse -noautoopen -mountpoint "$PWD/volume" "$image"
trap 'hdiutil detach "$PWD/volume"' EXIT
codesign --verify --strict --deep volume/Blender.app
codesign -dv --verbose=4 volume/Blender.app 2>&1 |grep -E '^(Authority|TeamIdentifier)'
codesign --verify --strict -R '=anchor apple generic and certificate leaf[subject.OU] = "68UA947AUU"' volume/Blender.app
if [[ ! -d Blender.app ]]; then ditto volume/Blender.app Blender.app; fi
codesign --verify --strict --deep Blender.app
codesign --verify --strict -R '=anchor apple generic and certificate leaf[subject.OU] = "68UA947AUU"' Blender.app
Blender.app/Contents/MacOS/Blender --version
