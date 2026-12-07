# WorldShell integration review

| Evidence | Finding | Correction / verification |
| --- | --- | --- |
| [First integrated overview](smoke-01/frontier-ground-overview.png) | Near and far ridges filled much of the overview sky. | Lowered ridge crest heights and shortened the sky gradient transition. [Corrected overview](smoke-02/frontier-ground-overview.png) and [ridge view](smoke-02/frontier-ground-afternoon.png) preserve visible cloud coverage and horizon layers. |
| Isolation and restoration source review | Static sun shadows were invalidated for asset and lighting changes. Mesh visibility controls also needed to invalidate the cached shadow map. | Selection changes now request one shadow-map refresh. The final bundle re-ran physical picking, isolation, visibility restoration, focus, light changes and capture. |
| [Fixture integration receipt](smoke-02/execution.json) | An intentionally malformed replacement failed to parse. | The previous fixture stayed mounted; removal, file import and canonical restoration subsequently worked. |
| Git staging check | Bundled upstream shader literals contain trailing blanks and mixed indentation. | Preserved the exact verified distribution bytes and marked the generated HTML as non-diffable in Git. Editable source still receives the normal whitespace check. |
| [Terrain geometry checks](WF-02-04-spatial.json) | Acceptance required world height to agree with the actual split triangles. | Verified determinism and checked the height sampler against 128 Three.js ray intersections. |

Rendered previews were inspected by the implementation agent. Automated acceptance ran in a separate fresh Chrome context. Mission Control visual acceptance remains pending.
