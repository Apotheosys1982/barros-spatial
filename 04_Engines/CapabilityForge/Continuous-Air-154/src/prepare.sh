set -eu
for i;do
 until test -s archive/$i.glb;do sleep 5;done
 node src/decode.mjs "$i"
 node src/runtime.mjs "$i"
 bash src/py src/board.py "$i"
 rm "local/decoded/$i.glb"
done
