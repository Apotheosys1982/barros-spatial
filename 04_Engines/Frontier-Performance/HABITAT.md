# HabitatForge · Frontier Recreation

## How to decorate a room

In Creator mode, open the interior editor in Frontier House or an expanded treehouse. Select an existing item by its floor footprint or choose a thumbnail for a new piece. Drag or tap the floor to move it. Choosing another model while a piece is selected previews a replacement. Use **Place** to commit or **Cancel** to discard the preview. **Done** exits and drops any unfinished preview. **Remove**, **Undo**, **Redo** and resetting the current room act immediately.

Keyboard shortcuts are R for a quarter turn, arrows for five-centimetre adjustments, Enter to place and Delete to remove. Escape cancels the selection or exits. Use Command or Ctrl with Z to undo, and add Shift to redo.

The villa retains its fitted cabinetry, dining table, nursery and upstairs fixtures. Its four dining chairs, sofa group, rug, console with books and coffee table can be edited. Each treehouse has a separate furnishing plan. Wall items snap to the solid wall beside the entry, or the east lounge wall in the villa. Rugs and pendants use separate placement layers. Lamp controls include brightness and a power switch.

## Integration

- `src/habitat-forge.js` exposes `createHabitatForge({scene,camera,canvas,navigation,assets,renderer,signal,sound,onEdit})`. The host owns entry portals, characters and mode gating. Suspend character input while `editing` is true.
- `enter(i)` selects one of twelve rooms, indexed 0–11. Render `scene` from the returned controller after each `update(seconds,nightFraction)`. `leave()` releases that interior and restores the park scene. Index −1 denotes the house. The door is at positive Z. The room floor is Y = 0, with walls at X = ±4.6 and Z = ±3.6 metres.
- `constrain(i,x,z,radius)` resolves an expanded room's planar collisions. `spots(i)` returns reachable interaction and rest anchors. Query `action(i,x,z)` for lamp or toy prompts. The villa uses the existing cabin world solids and a mesh-to-solid ID attached in `cabin.js`.
- `src/habitat-layout.js` holds the 27 models' footprints, room presets, parsing and validation. Validation checks physical layers and protected circulation areas. Treehouse routes flood from the door on a 20 cm grid with 29 cm clearance. The villa uses explicit protected regions for fixed architecture, circulation and the nursery.
- `src/habitat-studio.js` builds meshes, materials and the illustrated window view. The four room families are lodge, retreat, loft and lookout. Windows use a staged landscape with day/night response. The controller allows up to four powered local light sources at once. Additional fixtures retain their visible emission.
- `src/habitat-editor.js` handles the overhead view, model thumbnails, keyboard and pointer controls. Dispose the controller and abort the host signal when retiring the session.

## Saving and recovery

The local storage key is `frontier.creator.habitat.2.house` or `frontier.creator.habitat.2.N` with the room index in place of N. The reader also checks the equivalent version 1 key when version 2 is absent. Files hold a version, a display room name and an items array. Each item has a unique id, kind, x/z position, angle in quarter turns, tint index, finish, on/off state and light level. Native villa groups carry a native flag. The destination room determines validation on import.

Only committed data is exported. History holds up to 40 edits per room per session. A room holds at most 48 pieces. Unreadable stored data falls back to that room's default arrangement. Invalid imports leave the current arrangement intact. If storage is unavailable, export before exiting. Moving a standalone HTML to a new location can change which local data a browser sees.

## Verification

Run `node tools/habitat-qa.mjs` and `node tools/habitat-villa.mjs` from the revision root with dependencies and Chrome installed. These focused checks exercise default layouts, navigation anchors, model attributes, rejected and accepted placements, history, file import, villa collision updates and browser persistence. JSON receipts and stills go into `evidence/habitat-*`. They cover the module in a browser harness. Full character traversal and physical device checks belong to the game integration review.
