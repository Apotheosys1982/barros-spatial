set -e
sh pressure.sh >>proof/pressure.log
node build.mjs >proof/build.log
/usr/bin/time -l sh motion.sh >proof/clip3.log 2>&1
sh review-frames.sh
cmp .tmp/upper.jpg .tmp/flow-098.jpg
shasum -a 256 .tmp/upper.jpg .tmp/flow-098.jpg .tmp/lower.jpg .tmp/flow-190.jpg >proof/pose-hashes.txt
/usr/bin/time -l sh verify-flow.sh >proof/final-regression.log 2>&1
sh preserve.sh >proof/preserve.log
node web.mjs ../../../10_Releases/Whiteout-Ashera/public
sh pressure.sh >>proof/pressure.log
