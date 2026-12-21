set -e
bash src/blender master >local/master.log 2>&1
shasum -a 256 assets/Canonical.* lab/src/skeleton.json art/Turnaround.png art/Equipment.png art/deck.png > proof/identity.sha
bash src/blender sole >local/sole.log 2>&1
node src/rig.mjs
node src/study.mjs
node src/inspect.mjs
bash src/blender bake >local/bake.log 2>&1
