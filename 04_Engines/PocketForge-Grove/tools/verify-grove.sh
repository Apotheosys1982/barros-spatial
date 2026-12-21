#!/bin/zsh
set -e
node tools/build.mjs >evidence/build.log 2>&1
node tools/surfaces.mjs >evidence/paths.json 2>evidence/paths.err
node tools/traffic.mjs >evidence/traffic.json
for job in inspect-actions trail-touch inputs roam continuous-trial trail-test;do
 echo "checking $job";node tools/$job.mjs >evidence/$job.log 2>&1 || { tail -c 650 evidence/$job.log;exit 1; }
done
