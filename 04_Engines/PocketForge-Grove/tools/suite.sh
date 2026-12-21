#!/bin/sh
set -u
run(){
 echo "$(date '+%T') $1"
 node "tools/$1.mjs" >"evidence/$1.log" 2>&1
 echo "$1 $?" >>evidence/suite.log
 tail -6 "evidence/$1.log" | cut -c1-240
}
run geometry-control
run gallery
run regression
run editor-test
