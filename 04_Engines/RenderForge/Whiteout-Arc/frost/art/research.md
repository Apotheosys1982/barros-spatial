# Player view research

[First Person Rendering, Epic Games](https://dev.epicgames.com/documentation/en-us/unreal-engine/first-person-rendering) treats foreground projection separately from the world. Retain the RenderForge foreground pass, animate the actual model between both poses and keep perspective consistent across movement. Do not zoom the whole scene to fix an oversized foreground model.

[Weapon Production, 80 Level](https://80.lv/articles/001agt-weapon-production-building-texturing-lighting) discusses readability and detail density where the camera spends time. Allocate small bevels, overlaps and contrast to the back face, upper plane and camera-facing flank. The user's frames show broad quiet matte faces, orange underneath and tiny blocks of cyan, with almost no exposed glow.

[First person animation, CG Cookie](https://blog.cgcookie.com/posts/how-great-first-person-animations-are-made-10-tips-for-animating-fps-characters-in-blender/) describes preserving the centre of attention. Recess the forward silhouette below the reticle, show a centered opening for focus, and give the sleeves a clear diagonal. Reference frames 1 and 2 have black side margins. Compare the picture area only. The original studio ring and all three new proposals were rejected. No external design or downloaded art enters the game.
