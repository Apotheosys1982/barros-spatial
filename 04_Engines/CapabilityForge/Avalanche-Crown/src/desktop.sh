#!/bin/bash
set -eu
app="$HOME/Desktop/ALPINE.app"
stage="$PWD/local/ALPINE Avalanche Crown.app"
dest="$HOME/Desktop/ALPINE Avalanche Crown.app"
test ! -e "$dest"
test ! -e "$stage"
codesign --verify "$app"
cp -cR "$app" "$stage"
if xattr -p com.apple.FinderInfo "$stage" >/dev/null 2>&1;then xattr -d com.apple.FinderInfo "$stage";fi
out="$stage/Contents/Resources"
for f in "$out"/alpine-*.js; do mv "$f" local/; done
for f in web/*.jpg web/*.mp4 web/*.js web/*.html web/*.png web/*.txt; do cp -c "$f" "$out/";done
plutil -replace CFBundleVersion -string 14 "$stage/Contents/Info.plist"
plutil -replace CFBundleShortVersionString -string 1.5.0 "$stage/Contents/Info.plist"
plutil -replace CFBundleIdentifier -string com.barrosworks.alpine.crown "$stage/Contents/Info.plist"
for k in CFBundleName CFBundleDisplayName; do plutil -replace "$k" -string 'ALPINE Avalanche Crown' "$stage/Contents/Info.plist"; done
codesign --force --sign - "$stage"
codesign --verify --strict "$stage"
mv "$stage" "$dest"
codesign --verify --strict "$dest"
codesign --verify "$app"
