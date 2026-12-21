set -eu
mkdir -p .tmp proof/phone
for task in gesture-test test collision-test guide-check kinetic-test wreck-test windup-test phone context; do
 node "$task.mjs" >"proof/$task.log" 2>&1
done
node run.mjs --phone
node run.mjs
