#!/bin/bash
set -eu
cd "$(dirname "$0")"
lab=../../PerceptualForge/ALPINE
mkdir -p trial/tools trial/references trial/control trial/proof
cp -R "$lab/src" trial/
cp "$lab"/tools/{skin,browser,record,bench,build}.mjs trial/tools/
cp "$lab"/references/supernova.jpg trial/references/
cp "$lab"/THREE-LICENSE.txt "$lab"/package*.json trial/
if [ ! -e trial/node_modules ];then ln -s ../../../PerceptualForge/ALPINE/node_modules trial/node_modules;fi
python3 skinfix.py
sed -i "" "s/barros.alpine.supernova.002/barros.meshforge.rig.001/" trial/src/main.js
sed -i "" "s/3D Movement lab &nbsp; 03/MeshForge • Rig study/;s/3D • DRAG TO ROTATE/DRAG TO ROTATE/" trial/src/index.html
cd trial
sed -i '' 's/<title>[^<]*<\/title>/<title>MeshForge • Supernova • Rig test<\/title>/;s/Inspect rider/Inspect 3D rider/' src/index.html
node tools/build.mjs
node tools/skin.mjs
