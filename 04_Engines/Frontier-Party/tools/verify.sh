#!/bin/sh
# Run from the revision folder. Do not overlap the performance runs.
set -u
mkdir -p evidence
: > evidence/runner.log
check() {
 label="$1"; shift
 printf "Starting %s %s\n" "$label" "$(date +%T)" >>evidence/runner.log
 "$@" > "evidence/$label.log" 2>&1
 result=$?
 printf "%s exit=%s %s\n" "$label" "$result" "$(date +%T)" >>evidence/runner.log
}
check dusk node tools/dusk.mjs
check paired node tools/matched.mjs
check resources node tools/resource-cycle.mjs
check mobile node tools/benchmark-rec.mjs phone
check continuity node tools/continuity.mjs
check portals node tools/portals.mjs
check habitat-qa node tools/habitat-qa.mjs
check habitat-villa node tools/habitat-villa.mjs
check architecture node tools/architecture-check.mjs
check bounce node tools/party-bounce-test.mjs
check sports node src/sports-check.js
for suite in cat-behavior climb-and-ramp park house-and-ride ride-surface tag-score versus wildwood; do
 check "$suite-checks" node "tools/$suite-checks.mjs"
done
check preservation shasum -a 256 -c evidence/baseline.sha
