set -eu
mkdir -p proof/phone
node hand-test.mjs >proof/hand.json
node orb-test.mjs >proof/orb.json
for i in test gesture-test kinetic-test guide-check phone wreck-test collision-test run;do
 echo "$i"
 node "$i.mjs" >"proof/$i.log" 2>&1
done
node run.mjs --phone >proof/phone-route.log 2>&1
sh follow/inspect.sh >proof/studio.log 2>&1
echo 'Ashera regression passed.'
