# Arroyo · independent daylight check

From the Photo source directory, use an offline Chrome installation, the pinned Node dependencies and a local Python environment at `reference/.scratch/venv` matching `reference/req.txt`. The scripts use Mitsuba scalar RGB on CPU. The local checkout reuses the existing reference interpreter. No bulk asset downloads or remote rendering services are required.

```sh
python3 reference/suite.py development
# Once the final application is frozen, evaluate the sealed views.
(cd reference && shasum -a 256 -c holdout.sha)
python3 reference/suite.py holdout --freeze "$(shasum -a 256 Arroyo.html | cut -c1-64)"
```

Each run exports visible meshes, instance transforms and colors, texture data, physical lighting, the camera matrix, the browser's actual display and its pre-display linear buffer. A new application hash is required on each build. The scratch stage is limited to 146 MB of snapshot binary plus the framebuffer and metadata. Successful runs reclaim that stage. The per-view snapshot JSON records the export contract, with offsets into this transient binary. To restore the binary, repeat the export on the exact source build. The camera entry in this run is a diagnostic frontal view. The locked views and movement test are excluded from development. A frozen build may resume an interrupted acceptance run. After inspecting a held-out result, use a new sealed evaluation for any further corrections.

## What matches

- The path renderer traces physical meshes, including the surrounding neighborhood, instanced plants and the explicit tree source for the hybrid layer. Its browser partner switches to the same mesh tree mode. The separate holdout movement test retains the production representation. The interactive application continues to offer other modes.
- Framebuffer dimensions, projection, clipping, aim, light position and energy come from the actual browser export. The path renderer samples a sky gradient from the authored horizon and zenith radiance, using the same vertical weighting as the native bake. It never reads the runtime irradiance volume, reflection captures, hemisphere fill, occlusion masks or tone-mapped pixels to estimate incident light.
- The reference display transform applies the same white balance, highlight shoulder, ACES and sRGB mapping to independently computed radiance. A control replays that transform on browser HDR values and rejects mean absolute RGB error of one display level or more. Numerical discrepancies include an absolute pre-display linear measure and absolute display luma over the full frame and a fixed central region per camera.

## What differs

The shower uses the exported dielectric index. The closed window uses a single equivalent dielectric slab with surrogate index 2.30 and 0.825 transmission multiplier per interface. These are optical proxies for the four interfaces and neutral solar coating, chosen to approximate aggregate normal-incidence reflectance and transmission. They are unsuitable as physical glazing specifications. Grazing angles and refraction differ. The old adapter treated both faces as complete thin panes. Smooth dielectrics preserve reflection and ray displacement, but the finite-depth path integrator can miss refracted direct sun paths. This can bias illumination in shadowed interiors. No exact glazing agreement is implied. Localized real-time reflections, stylized aerial perspective, shader-only leaf scattering, baked contact corrections and view-dependent effects are not copied. Averages approximate vertex tint for textured meshes. Untextured foliage retains its individual vertex and instance tints. A finite number of path samples can miss small bright emitters. Principled surface response, emitter cutoffs and emissive area sampling differ from the runtime approximations.

## How to read the measurements

Compare each `*-rt.png` with `*-path.png`. The `*-path.json` files include the path-tracing steps and precision checks. On the orchard and withheld cameras the two independent 12-sample batches are compared before merging, so seed disagreement describes sampling uncertainty separately from runtime mismatch. The locked limits are 3/255 mean absolute luma at 32 × 18 and 6/255 at 480 × 270. Fine detail remains unqualified wherever the corresponding flag is false. The separate 640 × 360 facade uses 32, 32, 64 and 128 new samples, with the final comparison between two independent 128-sample estimates. The dimensions and budgets are intended for broad daylight and composition diagnostics. They cannot certify fiber, glass, grain or moving-edge quality. The movement check samples 65 poses, reports collisions and flags mean absolute normalized image changes above 0.12. A small local jump may be invisible in the whole-frame mean.

The five operator examples and macro studies provide artistic targets. Their optics, exposure and scene layouts differ, so pixel error against those examples would be misleading. Assess reflected detail, softness of shade, landscape transitions, sense of place and construction by direct visual review. Keep approval with the operator.
