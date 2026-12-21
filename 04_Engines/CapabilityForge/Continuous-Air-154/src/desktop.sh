#!/bin/bash
set -eu
app="$HOME/Desktop/ALPINE Avalanche Crown.app"
stage="$PWD/local/Stage.app"
backup="$PWD/local/ALPINE Avalanche Crown 1.5.3.app"
test ! -e "$stage" && test ! -e "$backup" || exit 1
codesign --verify --strict "$app"
test "$(plutil -extract CFBundleShortVersionString raw "$app/Contents/Info.plist")" = "1.5.3"
cmp ../Heel-Grabs-153/web/index.html "$app/Contents/Resources/index.html"
cp -cR "$app" "$stage"
res="$stage/Contents/Resources"
mv "$res"/alpine-52f46a1e2ed7.js local/previous.js
cp -c web/*.js web/index.html "$res/"
plutil -replace CFBundleVersion -string 18 "$stage/Contents/Info.plist"
plutil -replace CFBundleShortVersionString -string 1.5.4 "$stage/Contents/Info.plist"
codesign --force --sign - "$stage"
codesign --verify --strict "$stage"
mv "$app" "$backup"
if ! mv "$stage" "$app";then mv "$backup" "$app";exit 1;fi
codesign --verify --strict "$app"
cmp "$app/Contents/Resources/ALPINE.icns" "$backup/Contents/Resources/ALPINE.icns"
