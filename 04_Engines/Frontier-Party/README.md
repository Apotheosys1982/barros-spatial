# Frontier Ground • Water Balloon Party

Local revision FG-PARTY-003 inherits Frontier-Performance. The older distribution and PocketForge remain intact. No remote deployment.

Open the existing Frontier Ground desktop app in Chrome. Choose Outings → Bluebird rooftop and press E when Water Balloon Party appears. The bird lands at the southeast rail junction. Other elevated perches continue to work. The closest roof corner is used when starting on a top rail.

Move the mouse or use WASD or the arrows. A mint ring identifies the automatically selected animal. Track a moving animal by resting the mouse. Steer beyond the ring to release it. Click the view or press Space, F, Enter or E to splash. Tab cycles manually. Escape cancels the current draw or flight and exits to the perch. On touchscreens, drag to aim, tap the scene to launch and tap Leave to exit. Manual controls also appear when Chrome cannot capture the pointer.

Animal hits earn 10 points, hoop hits 5. The mint part of the meter doubles the award at press time. A moving animal can still get behind cover. The balloon follows the recipient selected at launch and the camera remains free. A startled companion uses a new navigation path. Trampoline riders take a safe landing first. Wildlife uses its own evasion behaviors.

The separate Lanternwood desktop app opens PocketForge/dist/Lanternwood.html in Chrome. Select New adventure or Continue. No Frontier Ground embedding is involved.

## Local verification

The engine directory uses the adjacent WorldForge node_modules and MotionForge sources. The party code, art articulation, routing, wildlife and recreation entry point live in src. Run npm run build and then run the following serially from this directory.

    node tools/party-controls.mjs
    node tools/party-bounce-test.mjs
    node tools/check-party.mjs
    node tools/check-party.mjs phone
    node tools/lantern-check.mjs

Desktop checks run in a fresh offline Chrome context. The steering test combines mouse motion and a precise synthetic relative mouse event to target roaming wildlife. Landscape touch input uses Chromium emulation. The game uses the same save keys as the baseline. No device saves were migrated. The launchers refer to absolute paths. If this workspace moves, update the paths and sign the bundles again.

## Review notes

Early inspection caught the stand intersecting the upper rail because the parapet height excluded the metal guard. Corrected against the bird's measured perch. The first wildlife test selected a moving bird just as it went behind the guard. Retarget verification now prioritizes an exposed bird. A directional test caught an opposing lean in the initial pull. Revised local pitch and checked axial draw at five headings. Operator feel and physical touch remain independent qualifications.
