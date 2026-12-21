#!/bin/bash
set -eu
app="$HOME/Desktop/ALPINE.app"
old="$HOME/Library/Application Support/BARROS/ALPINE-frozen-MF-ALP-012/ALPINE.app"
stage="$PWD/local/ALPINE.app"
test -d "$app"
test ! -e "$old"
test ! -e "$stage"
codesign --verify "$app"
for f in ../MF-ALP-012/web/*; do
 name=$(basename "$f")
 [ "$name" = _headers ] || cmp "$f" "$app/Contents/Resources/$name"
done
mkdir -p "$(dirname "$old")"
cp -cR "$app" "$stage"
if xattr -p com.apple.FinderInfo "$stage" >/dev/null 2>&1;then xattr -d com.apple.FinderInfo "$stage";fi
out="$stage/Contents/Resources"
mv "$out/alpine-ef47cf7bb99d.js" local/legacy-runtime.js
for f in web/*.jpg web/*.mp4 web/*.js web/*.html web/*.png web/*.txt; do cp -c "$f" "$out/";done
plutil -replace CFBundleVersion -string 3 "$stage/Contents/Info.plist"
plutil -replace CFBundleShortVersionString -string 1.1 "$stage/Contents/Info.plist"
codesign --force --sign - "$stage"
codesign --verify --strict "$stage"
mv "$app" "$old"
if ! mv "$stage" "$app";then mv "$old" "$app";exit 1;fi
codesign --verify --strict "$app"
codesign --verify "$old"
touch "$app"
