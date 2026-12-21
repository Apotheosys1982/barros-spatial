# Lanternwood • Free exploration

Local work order PF-ROAM-002 builds on PocketForge 1.0. The desktop Lanternwood app points to dist/Lanternwood.html. Keep that file in place. Use Continue to resume a browser save. The world ID and save key are unchanged. Launching an older tab can overwrite progress if both tabs save at the same time.

## Controls

Walk with WASD, arrows or a drag. Hold Shift to run. Tap Space to jump, even while an interaction is available. Push toward a surface during takeoff to climb it. Touch supports steering with one finger and tapping Jump with another. Clicking a visible surface selects it for automatic travel. Use E, Enter or the prompt for interactions. Named destinations and the Journal still route Pip automatically. Escape pauses and saves.

## Design

The original world file, characters, palettes and art remain unchanged. The playable outdoor area includes the surrounding grass belt. Beyond that is the edge of the diorama. Story transitions still require their original conditions. Water is traversable as shallows. Flower sprites, grass tufts, particle effects, loose collectibles and decorative trim are detail, not individual platforms.

The player uses a continuous, substepped foot position and gravity. Space adds a jump, and contacting an uphill face during the rise boosts the arc to clear it. Traversal primitives are authored in asset space and transformed into a spatial hash. These include tapered canopies, gables, wheel, decking, bridge rails, boxes, lamps and furniture. The simulation also consumes the shoreline stone dimensions produced by the art pass. These are approximations. Fine leaves, decorative roof ridges, the animated mill paddles and ornamental protrusions do not each have separate physics. Motor routes are computed on demand and include the cost of climbing and wading. The lab and editor validation retain the original conservative walking grid. Editor playtests use the new game controller.

The reveal pass tests sight lines to the player sprite against grouped instances. Foliage uses texture alpha. Occluding assemblies temporarily leave their regular batches and a mask pass renders their silhouettes. The outline composite uses neighboring mask samples. The supporting surface is exempt, and moving clear restores the instance matrices. No new original assets or external dependencies were added.

## Rebuild and checks

Use the same Node and locked dependencies as the baseline. The working directory links WorldForge/node_modules. Run the following serially from PocketForge-Roam.

    node tools/build.mjs
    node tools/surfaces.mjs
    node tools/play.mjs
    node tools/regression.mjs
    node tools/inputs.mjs
    node tools/roam.mjs
    node tools/review-roam.mjs

The comparison gallery is the original comparison reference. play.mjs follows the 26-stop story using the game's route commands. inputs.mjs checks a previous-build save in a clean Chrome context, a projected click, and simulated multitouch. roam.mjs seeds camera positions with Restore and uses live keyboard input. Tests use distinct isolated browser profiles. No physical mobile device or user approval is implied.

## Corrections during verification

The first path through Starling Square stalled on a resident. Added dynamic route clearance. The first foliage mask included interior texture contrasts and could remove the very tree Pip landed on. Corrected the alpha mask, exempted supports and adjusted the roof and crown heights. The desktop transition retains the previous app bundle in the path recorded in evidence/backup.txt. Both original game files are recorded in evidence/baseline.sha.
