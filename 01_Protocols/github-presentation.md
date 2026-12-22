# BARROS GitHub presentation standard

Every new or refreshed BARROS GitHub repository, public or private, must use [ShieldCN](https://shieldcn.dev/) in its README. This applies to source releases, product showcases and engineering collections. Treat a failed preflight as a publication blocker. Repository visibility, permissions, licensing and release approvals remain independent.

## Release notes for every BARROS update

Lead each release with **What’s new in [product] [version]**. List the main features, fixes and behavior changes in plain language. Explain what users will notice, how to try new controls or modes, and any important compatibility limits. Cover the main changes since the previous public release, including intervening builds.

Keep the technical notes, verification scope, known issues, credits, downloads and checksums below the highlights. For GitHub releases, put the highlights in the published release description and keep the repository’s versioned notes in sync. Read the published page back and check it against the shipped changes. Preserve existing visibility and publication permissions.

## Design the entry points

1. Put the name, a short description and original art or an approved in-engine capture first. A ShieldCN header works well for technical collections.
2. Center a row of three distinct ShieldCN actions. Games can offer Play, Watch and Download. Engineering collections can offer Quickstart, Architecture and Recovery. Match the labels to working destinations and include meaningful alt text. Do not claim unmeasured performance or unverified qualification.
3. For visual work, show a compact gallery of actual results with captions. Link to implementations, references or playable builds. Record the origin of each image. Keep engineering notes and setup instructions accessible underneath.
4. Generate static SVGs at shieldcn.dev. Save reviewed copies in docs/badges/ with the exact generation URLs in sources.txt. Use only public, non-sensitive labels and standard icons. Never send private URLs, asset names, credentials or telemetry to the generator. Link badges locally with HTML anchors in the README. See the [working example](../docs/badges/sources.txt).

## Before publishing

From the BARROS Spatial checkout, run the offline check on the intended worktree and again on the exact candidate commit.

```sh
python3 -B 09_Verification/shieldcn.py "$PROJECT"
python3 -B 09_Verification/shieldcn.py "$PROJECT" --ref "$COMMIT"
```

The check verifies local artwork, ShieldCN source URLs, SVG structure, labels, three distinct actions and local destinations. It cannot establish authorship or availability of external services. Compare the saved SVG bytes against the source at generation time, inspect the narrow and wide layouts, and open the intended destinations. Check relative paths in the commit that will ship. After publication verify the remote commit and the rendered README. Keep private content inside the approved repository. Never submit a private README to a third-party preview service.

## Local push protection

For each new checkout, run `python3 -B 09_Verification/install-shieldcn.py "$PROJECT"` from Spatial. This installs a local pre-push check for the incoming main branch tree. It leaves custom hook paths and existing hooks alone. If the repository already has a hook, integrate the checker there. The local showcase scripts also call the checker before pushing.

Hooks are local and rely on the relative path to the Spatial checkout. Reinstall after moving projects. Check other branches, new clones and web edits explicitly. This policy does not install account-wide GitHub rules or run a billed workflow.
