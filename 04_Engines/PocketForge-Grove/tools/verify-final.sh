#!/bin/zsh
set -e
node tools/build.mjs >evidence/build.log 2>&1
for job in film continuous-trial trail-test trail-touch inputs roam play regression;do
 echo "checking $job"
 /usr/bin/time -l node tools/$job.mjs >evidence/$job.log 2>&1 || { head -c 700 evidence/$job.log; exit 1; }
done
node tools/review-roam.mjs >evidence/checked.json
