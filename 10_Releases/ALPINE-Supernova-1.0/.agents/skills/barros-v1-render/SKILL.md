---
name: barros-v1-render
description: "Integrate a WebGL rider, environment and replay into a BARROS game."
---

# RenderForge

Integrate a WebGL rider, environment and replay into a BARROS game.

## Dependencies

Use the locked ALPINE package dependencies, a hardware accelerated browser, RenderForge backend and the registered atlas.

## Demonstrated in ALPINE

The Three.js backend renders the live game, inspection and alternate cameras. The release loads from an offline app and a public static origin.

## Procedure

1. Read renderforge.js and view.js. Keep physics independent from camera matrices and visual effects.
2. Run node tools/check.mjs from the derivative lab. Compare all rider variants and verify a fresh mount after disposal.
3. From the 012 folder run node src/check.mjs app on an installed copy. Test production separately using live mode.

## Limits

The app packages a local script. The web loader fetches a large versioned script. Match the actual loader target before testing.

## Failure to avoid

The badge injected on the first hosted test covered Pause. Check actual pointer input on the live host as well as desktop offline.

## Reference implementation and receipts

Paths start at the BARROS-Spatial repository root.

- `04_Engines/CapabilityForge/MF-ALP-012/lab/src/renderforge.js`
- `04_Engines/CapabilityForge/MF-ALP-012/lab/src/view.js`
- `04_Engines/CapabilityForge/MF-ALP-012/src/boot.js`
- `04_Engines/CapabilityForge/MF-ALP-012/proof/live.json`
