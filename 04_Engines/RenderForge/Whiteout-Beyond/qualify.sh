set -eu
mkdir -p .tmp proof/phone
node build.mjs
node map.mjs
for task in gesture-test test collision-test guide-check kinetic-test wreck-test windup-test phone standalone context; do
 echo "$task"
 node "$task.mjs" >"proof/$task.log" 2>&1
done
node run.mjs --challenge >proof/challenge.log 2>&1
node run.mjs --phone >proof/phone-route.log 2>&1
sh film.sh
node perf-campaign.mjs >proof/perf.log
python3 package.py
sh clean.sh >proof/clean.log
