# BARROS Spatial · Capability Acquisition Doctrine

**Use the verified implementation that meets the brief most effectively across the expected production run.** BARROS owns the creative direction, integration contract and acceptance tests. Build only the missing or demonstrably insufficient parts.

## Make the decision before writing a new subsystem

1. **Define the output.** Pick one representative production task, a named target device, an input revision, an expected number of uses and a minimum acceptable result. Include visual authority, editable source, export fidelity, offline operation and frame or memory limits where applicable.
2. **Check BARROS first.** Search the [capability registry](../03_Registries/capabilities.json), the relevant engine contract, and [CapabilityForge experiments](../04_Engines/CapabilityForge/EI/registry.json). Read the receipt for the exact operation, version, hardware and output. Check the current project as well. Catalogs can lag working implementations.
   **Existing technology inventory first.** Before building any capability or acquiring technology, search by operation with `python3 04_Engines/CapabilityForge/EI/inventory.py <terms>`. Check installed native features, bundled add-ons, authenticated tools and previously acquired assets. Record availability, exact programmatic interface, observed test and evidence, cost or entitlement, limits and remaining gap. Check relevant pins and refresh live schemas as needed. Distinguish documented support, callable interfaces, fixture results and production acceptance. An empty search calls for inspecting the underlying tools. Reuse the existing path where it meets the brief. Record why it falls short before developing or acquiring an alternative.
3. **Compare plausible open-source options.** Check provenance, maintenance, exact versions, dependency tree, install behavior, permissions, tool license, third-party asset terms, export and distribution obligations. Estimate setup, learning, adapter work, verification, maintenance, hardware and agent usage. Eliminate a poor fit with a recorded reason. Avoid a new tool trial for a routine use already covered by current evidence.
4. **Choose reuse, adapt, pilot, custom or defer.** Reuse the existing path when it wins. Adapt a narrow interface when that closes the gap. If a credible alternative could improve the result but evidence is missing, propose a bounded pilot within the authorized scope. For custom work identify the failed requirement, rejected alternatives and smallest necessary change.
5. **Keep the production boundary explicit.** Prefer scripted, headless authoring where practical. Keep editable originals, commands and dependency locks with the production source. Pass portable exports through the existing importer and checks. Add a runtime dependency only when it solves a runtime requirement and its measured benefit justifies the download, memory, performance, compatibility and support costs. Preserve the previous build and rollback instructions.
6. **Record and reuse the result.** Use the [decision template](capability-decision.example.json) alongside existing project evidence or include its fields in an existing receipt. For unchanged, qualified reuse a receipt reference and drift check suffice. Keep work-order schemas intact. Register only the demonstrated operation after independent checks. Reopen the decision when the input class, version, output contract, hardware, terms or quality bar changes.

This rule applies to the method chosen for authorized work. It grants no installation, production migration, artistic approval or release authority. Existing [art gates](art-authority.md) and [verification rules](verification.md) still apply.

## Compare the same accepted result

Use identical source material, acceptance criteria, device, viewport and runtime settings. Measure the current path and the candidate through import and review. Count failed attempts, fixes, setup and debugging. Preserve raw observations, including regressions. Separate first use from repeat work. A pilot can use an existing reproducible baseline instead of building an unnecessary second implementation.

| Question | Evidence to retain |
| --- | --- |
| Does the result meet the brief? | Matched views or motion, dimensions, materials, joints and animation checks as applicable. Keep independent review and operator acceptance distinct. |
| What does it cost to produce? | One-time integration and training, elapsed time per accepted output, hands-on minutes, peak memory, swap and retries. |
| Does it affect the game? | Offline smoke test, output and download sizes, load time, frame-time distribution and runtime memory on the same route. |
| Can another agent repeat it? | Pinned tools, input digest, script, export settings, clean rerun and output hash or declared tolerance for variable output. |
| Does it save agent usage? | Comparable meter readings for the same work and units. Keep unavailable readings null. Do not convert time, token count or file size into credits. |

For each comparable unit separately, calculate total cost as one-time cost plus the sum of observed per-output costs. Subtract candidate total from baseline total. A negative result is a loss. Label forecasts using expected repeats as estimates. Report actual savings only for measured matched work at accepted quality. Keep time, credits and memory separate. Unknowns remain visible even when a different metric justifies adoption.

## Initial decisions and next useful trials

| Need | Starting point | Evidence that would change the decision |
| --- | --- | --- |
| Rigid fixtures | Reuse [ScultaForge](../04_Engines/ScultaForge/README.md) for supported shapes. Frontier Ground imports the light and planter GLBs in [frontier-materials.js](../04_Engines/WorldForge/src/frontier-materials.js). | A required shape, material or animation fails the current contract, or another verified path reduces end-to-end cost. |
| Curved upholstery, fabric, rigging, baking, repeated details or multiview renders | Evaluate Blender as an offline authoring candidate per task. Keep [live bridge research](../04_Engines/CapabilityForge/EI/interop/README.md) separate. | Start with a disposable background export and reimport. Then compare one close-view draped furnishing with the [Solace baseline](../04_Engines/RenderForge/Solace/QUALIFICATION.md). Verify scale, surface quality, import and repeat editing. A successful cloth trial qualifies only that workflow. |
| Directional pixel characters | Retain [PocketForge’s current sprite workflow](../04_Engines/PocketForge-Grove/README.md). | Compare a controlled camera render against the same character, directions, foot anchors, silhouette and final pixel scale. Judge the complete motion sequence. |
| Gameplay infrastructure | Keep MotionForge as baseline. [Godot is a research candidate](../04_Engines/CapabilityForge/EI/registry.json). | Run the same movement and collision fixtures, check save/input compatibility, export footprint and offline performance. |
| Browser runtime | Keep the existing renderer. The [PlayCanvas exchange trial](../04_Engines/RenderForge/Ceiling/gaussian/proof/exchange.json) tested compressed PLY conversion. | Compare a specific missing browser capability using the same assets, interactions and device. Verify visual parity, dependency cost and rollback before changing the runtime. |

See the [local evidence check](../09_Verification/receipts/capability-baseline.json) for the scope of these observations. No matched savings measurements are available for these candidates.
