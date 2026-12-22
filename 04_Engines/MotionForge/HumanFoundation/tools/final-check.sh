#!/bin/bash
set -e
node tools/test.mjs
python3 -B tools/schema.py
node tools/qualify-hands.mjs
node tools/contact.mjs
node tools/pads.mjs
node tools/hand-ui.mjs
node tools/check.mjs
node tools/wrist.mjs Fingers
node tools/profile.mjs
node tools/contact-plates.mjs
node tools/plates.mjs
node tools/demo.mjs
python3 -B tools/freeze.py
