#!/bin/bash
set -eu
dest="$HOME/Downloads/ALPINE - Avalanche Crown 1.5.0"
test ! -e "$dest"
mkdir "$dest"
mkdir "$dest/proof"
cp -c Review.html "$dest/"
cp -cR web "$dest/"
for path in proof/*.mp4 proof/Trail-Guide.png proof/Avalanche-Crown.svg proof/*.json proof/*.md proof/rejected-grid.jpg proof/live-sheet.jpg;do
 cp -c "$path" "$dest/proof/"
 cmp "$path" "$dest/$path"
done
cd "$dest"
(cd web && /usr/bin/zip -X -q -6 ../ALPINE-1.5.0-Offline.zip *.html *.mp4 *.js *.jpg *.txt *.png)
unzip -tq ALPINE-1.5.0-Offline.zip
shasum -a 256 ALPINE-1.5.0-Offline.zip proof/*.mp4 > Checksums.txt
du -sh .
ls -lh *.zip
