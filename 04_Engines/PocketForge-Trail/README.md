# Lanternwood • Courier Trials

PF-TRAIL-003 incorporates the PF-ROAM-002 traversal pass on PocketForge 1.0. The desktop Lanternwood app points to dist/Lanternwood.html. Keep that file in place. Use Continue to resume a browser save. The world ID and save key are unchanged. Launching an older tab can overwrite progress if both tabs save at the same time.

## Controls

Walk with WASD, arrows or a drag. Hold Shift to run. Tap Space to jump, even while an interaction is available. Push toward a surface during takeoff to climb it. Touch supports steering with one finger and tapping Jump with another. Clicking a visible surface selects it for automatic travel. Use E, Enter or the prompt for interactions. Named destinations and the Journal still route Pip automatically. Escape pauses and saves.

## New paths and items

Press I for the satchel and J for the journal. From Starling Square choose any destination there to walk over. The south trails lead to Clover Yard and Firefly Range. Find Bramble Pantry to the west and Quill & Co. to the east. Press E at a counter or choose the merchant in the journal.

Equip with 1–4 or the gold-edged belt. X or F uses the selected item. Swipe or press C to chop with the Starblade near a hedge. Small shrubs around town can also hide treasures. Ring the bell in Clover Yard, then guard when the ring turns blue. At Firefly Range use either the bow or the sling near the four fireflies. Each selects the nearest unlit one automatically. Claim the 20 acorns under Journal → Quests. Cleared practice fields reset on a return visit. The rewards only pay once. The story and side quest can be completed in either order. Rose tonic speeds up walking for 45 seconds of play. The star pin doubles acorns gathered from shrubs.

Resident routes use a moving exclusion zone and test every movement increment. Blocked residents yield before recalculating. Restore checks for overlapping positions before the first draw. Sprite edges may overlap in perspective when characters stand at different depths.

## Design

The Sky Letter world is preserved in data/sky-letter.json. The playable edition uses data/world.json, produced by tools/trails.mjs. The playable outdoor area includes the surrounding grass belt. Beyond that is the edge of the diorama. Story transitions still require their original conditions. Water is traversable as shallows. Flower sprites, grass tufts, particle effects, loose collectibles and decorative trim are detail, not individual platforms.

The player uses a continuous, substepped foot position and gravity. Space adds a jump, and contacting an uphill face during the rise boosts the arc to clear it. Traversal primitives are authored in asset space and transformed into a spatial hash. These include tapered canopies, gables, wheel, decking, bridge rails, boxes, lamps and furniture. The simulation also consumes the shoreline stone dimensions produced by the art pass. These are approximations. Fine leaves, decorative roof ridges, the animated mill paddles and ornamental protrusions do not each have separate physics. Motor routes are computed on demand and include the cost of climbing and wading. The lab and editor validation retain the original conservative walking grid. Editor playtests use the new game controller.

The reveal pass tests sight lines to the player sprite against grouped instances. Foliage uses texture alpha. Occluding assemblies temporarily leave their regular batches and a mask pass renders their silhouettes. The outline composite uses neighboring mask samples. The supporting surface is exempt, and moving clear restores the instance matrices. The item sheet in direction/kit.png was created with ImageGen for this edition. The interface and in-world equipment share that source. No new external dependencies were added.

## Rebuild and checks

Use the same Node and locked dependencies as the baseline. The working directory links WorldForge/node_modules. Run the following serially from PocketForge-Trail. Keep the original sibling PocketForge build available for the save migration test.

    node tools/trails.mjs
    node tools/build.mjs
    node tools/traffic.mjs
    node tools/trail-test.mjs
    node tools/continuous-trial.mjs
    node tools/trail-touch.mjs
    node tools/surfaces.mjs > evidence/paths.json
    node tools/play.mjs
    node tools/regression.mjs
    node tools/inputs.mjs
    node tools/roam.mjs
    node tools/review-roam.mjs

The comparison gallery is the original comparison reference. play.mjs follows the 26-stop story using the game's route commands. inputs.mjs checks a previous-build save in a clean Chrome context, a projected click, and simulated multitouch. roam.mjs seeds camera positions with Restore and uses live keyboard input. Tests use distinct isolated browser profiles. No physical mobile device or user approval is implied.

## Corrections during verification

The first path through Starling Square stalled on a resident. Added dynamic route clearance. The first foliage mask included interior texture contrasts and could remove the very tree Pip landed on. Corrected the alpha mask, exempted supports and adjusted the roof and crown heights. The desktop transition retains the previous app bundle in the path recorded in evidence/backup.txt. Both original game files are recorded in evidence/baseline.sha.

The initial icon sheet exceeded the browser CSS variable limit. Direct binding passed reinspection. A 320 pixel touch layout initially crowded the tools and objective. The compact rules now separate those regions. The first browser test used an ambiguous destination selector and expected story dialogue when opening a shop. The test now selects the journal and waits for the actual shop tabs. trail-test uses seeded positions for close inspection. continuous-trial completes both areas from a new game with movement inputs and the same automatic routes used by the journal, without state injection.

The original app is under the folder in evidence/backup.txt. To roll back, quit the Lanternwood tab and restore that bundle to the desktop. Progress belongs to the current Chrome profile. Keep one active tab at a time.
