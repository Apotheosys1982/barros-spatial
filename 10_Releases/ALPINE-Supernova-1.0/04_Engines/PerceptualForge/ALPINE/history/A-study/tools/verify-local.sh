#!/bin/sh
set -eu
cd "$(dirname "$0")/.."
shasum -a 256 -c references/SHA256SUMS
node tools/check.mjs
node tools/faults.mjs
node tools/build.mjs
shasum -a 256 -c proof/rebuild.log
node tools/browser.mjs
