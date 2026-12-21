# BARROSArtisticAuthorityFirst • 1.0

This protocol applies across current and future BARROS Spatial projects. Operator instructions govern style, scope and delegated approvals. The simulated Art Direction Council translates that intent into a selected original design and locks its approved production references. Preserve existing artistic identity unless explicitly changed. Prior project engineering can carry over independently of its visuals. Keep official visual authority intake and release authorization separate.

## Council composition

Record the actual reviewer identities, simulated assignments and any overlap. Nine responsibilities do not imply nine independent agents. Independent judgments require different reviewers seeing the evidence before the selection decision. Keep disagreements and rejection history visible.

|Simulated responsibility|Decision evidence|
|---|---|
|Executive creative director|Distinctive design thesis, ambition, ranked decision and reasons to reject alternatives|
|Environment art director|Room hierarchy, relationship to architecture, competing focal points and navigation|
|Industrial designer|Human scale, load path, connection details, assembly and operation|
|Senior concept artist|Three different original designs, authored refinement and design signatures|
|Senior 3D asset artist|Orthographic reconciliation, measurable profiles, component and topology plan|
|Material artist|Scale references, optical response, channel provenance and close-up lighting|
|Architectural visualizer|Functional placement, physical clearances, construction and credible light response|
|Cinematographer|Matched lens and distance, locked exposure, broadside and grazing views|
|Independent visual QA|Reference discrepancies, severity, corrections and direct reinspection of rendered results|

## Gates

Copy [the example manifest](art-authority.example.json) to a new asset revision. Use pending until the relevant evidence exists and the responsible reviewers pass the gate. Store local relative paths within that revision. A gate can fail despite complete files. Record visible reasons, specific changes and repeat tests. Rejection blocks all dependent stages. When a sealed input changes, retain the old revision, fork a new revision with its predecessor digest and re-evaluate all affected gates. Keep an independent reviewer separate from the model author and the concept reviewers.

1. **Concept.** Write a brief covering identity, context, scale, construction, materials and lens. Generate at least three distinct original candidates. Record tool, exact prompts, provenance and masters. Specify each candidate as an image path plus the region identifying it. Record at least two independent critiques comparing all candidates, disagreements, selection and rejection reasons, and a separate refinement. If the authorized image tool is unavailable record this, recover qualified artwork and keep required generation pending.
2. **Modeling package.** Inspect the hero, front, side and three-quarter references, material closeups and construction details. Mark panels on shared sheets. Resolve discrepancies into a written source of truth with orientation, dimensions in metres, construction, materials, functional clearances, permitted deviations and rejected features. Freeze before geometry work.
3. **Geometry.** Inspect custom editable geometry against the approved silhouette from matching cameras. Measure bounds, component relationships and alignments. Check finite attributes, normals, degeneracy, topology and texture coordinates. State tolerances and known exceptions.
4. **Materials.** Preserve perspective-neutral artwork, surface-specific response and channel derivations. Inspect UV orientation and physical scale, edge continuity, grazing highlights, filtering, roughness, normal response and transmission where relevant. Include a closeup and correction findings.
5. **Standalone.** Compare high-resolution hero and alternate views to the lock. An independent reviewer records unresolved differences, verdict and corrective instructions. Reinspect corrected renders. Gate 5 only permits isolated local integration trials.
6. **Environment.** Verify actual playable placement, collision, scale, lighting, movement, reflections and measured performance. Record the operator's explicit visual acceptance of the reviewed revision separately from the technical assessment. Leave this pending while waiting for that decision. Formal distribution remains a separate action.

## Evidence mechanics

Run from BARROS-Spatial with Python 3.9 or later. Use one authorized writer per revision.

```sh
python3 09_Verification/art_gate.py PATH --through 2 --seal
python3 09_Verification/art_gate.py PATH --through 2
python3 09_Verification/art_gate.py PATH --through 5 --seal
python3 09_Verification/art_gate.py PATH --through 5
python3 09_Verification/art_gate.py PATH --through 6 --seal
```

Replace PATH with the revision manifest. Only seal an already reviewed prefix. Unsealed gates fail verification. The sibling .lock.json stores linked SHA-256 evidence records. Save the reported head digest in an independent record to detect lock replacement. Never recreate locks automatically to silence failures. Use correction records such as `{"gate":3,"failure":"rejection.md","action":"changes.md","recheck":"after.jpg"}`. Preserve raw failed artifacts. Verify through the affected stage before moving forward.

The verifier checks structure, image signatures, file presence, declared distinctness, stage order and digest correspondence. It cannot authenticate people, infer image quality, validate text decisions, prove visually distinct candidates, decode every image or authorize release. Human or delegated visual review and actual engine tests remain required. The dependency graph lives in [03_Registries/art-dependencies.json](../03_Registries/art-dependencies.json).
