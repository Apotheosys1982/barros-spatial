#!/bin/bash
set -eu
for i in {1..230}; do
 for item in body jacket pants helmet goggles boot binding glove;do
 if test -s archive/$item.glb && ! test -e inspection/$item-other.png && ! test -e local/$item.failed;then
 echo "start $item";sleep 1
 if node src/decode.mjs "$item" && src/blender inspect "local/decoded/$item.glb" 90 >local/logs/$item 2>&1; then echo "inspected $item"; else touch local/$item.failed; fi
 fi
 done
 if [ "$(ls inspection/*-other.png 2>/dev/null | wc -l)" -eq 8 ];then break;fi
 sleep 6
done
