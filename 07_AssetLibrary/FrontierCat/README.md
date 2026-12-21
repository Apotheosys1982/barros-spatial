# Frontier Cat

[Reference sheet](frontier-cat-reference.png) · [Animated GLB](frontier-cat.glb)

The built-in ImageGen tool produced the side, front, and three-quarter views. The editable model in `04_Engines/WorldForge/src/cat-rig.js` follows those silhouettes and uses sampled colors from the sheet. The tabby bands, cream markings, eye shapes, whiskers, and joint placement were modeled procedurally. No external texture or inference service is needed at runtime.

The GLB uses meters, right-handed Y-up coordinates, and forward −Z. It contains separately articulated legs, ears, head, and tail, with baked Idle, Walk, Sprint, Climb, and Swim tracks. WorldShell uses the same rig source and drives those poses from the live MotionForge controller. Rebuild the GLB with `node 04_Engines/WorldForge/tools/export-frontier-cat.mjs` from the repository root.

## ImageGen prompt

> Original low-poly 3D video game character reference sheet for remodeling a single stylized domestic shorthair cat for a playable outdoors game. Three full-body views at identical scale and standing neutral quadruped pose, arranged side by side on a uniform warm gray studio backdrop: left precise orthographic left profile facing left, center precise orthographic front, right three-quarter front view. Cat is an orange russet mackerel tabby with broad dark terracotta cheek, forehead, leg, and curved-tail bands; cream chin, bib, underbelly and four pale paws; clear saturated green eyes; triangular soft pink-lined ears, brown-pink nose, and a few fine cream whiskers. Grounded natural feline proportions, slightly expressive head and eyes, long tapered bending tail with dark tip, balanced realistic leg lengths and feline paw shapes. Low-poly softly faceted matte game asset style, large discrete shapes and readable clean markings, warm forest palette. Neutral diffuse lighting and minimal shadows. Every paw, ear and tail tip fully inside frame, silhouettes separated, no props, no floor grid, no annotations, no words or branding. Landscape character sheet.
