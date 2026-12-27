# Rebuild Solace Arroyo from its authoring inputs

The showcase at 50833b27b8d5d6a14bac548033ccf13a0e69553f owns the offline document, site builder and host. Spatial owns the Photo compiler and sealed assets. Use the solace archive profile, including .webp and the original image masters. The release overlay in consumers/arroyo supplies the adapter and spatial profile that joined these sources to RenderForge. The original inputs remain read only.

1. Follow QUICKSTART.md with the solace profile in place of alpine. Verify the hydration before proceeding. Retain the 2026-12-20 snapshot separately.
2. Check out Apotheosys1982/barros-renderforge at 7728aa887be9359184da2af4f52a21352a0c035f. Use Node 22, npm, Python 3.11 or later, a C++17 toolchain and the supplied package lock.
3. From this folder run the following command with a fresh destination.

```sh
python3 rebuild.py "$RECOVERY/04_Engines/RenderForge/Photo" "$ENGINE" "$NEW"
```

The default acquires npm dependencies. For a trusted existing locked installation append --modules followed by its node_modules directory. This option checks package versions and assumes the operator already verified dependency contents. It uses copy-on-write source copies on macOS. Neither mode imports existing mesh or indirect lighting caches. Allow ample working space for npm, geometry, the native tracer and distribution artifacts.

The compact compiler labels its plan Arroyo-compact.json. The original consumer reads Arroyo.json. Bind only the approved plan digest, fail on stale data, then run the unchanged consumer. The published offline artifact must match c6b580842966a42420d488bb000ede714ebfd2f34b8cbe743fa731f073cf2ab8. Compare it with docs/index.html in the pinned showcase. Run that checkout's build-site.py to reconstruct the site separately. Keep production unchanged.

Use the Spatial Agent Kit branch brs-vis-002 and its prepare-photo command against the recovered Photo directory for subsequent property assembly. Do not replace the recovered station with application-specific code.
