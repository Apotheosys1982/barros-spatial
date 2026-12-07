#!/usr/bin/env python3
"""Check committed WorldShell evidence against the actual standalone artifact."""
import argparse
import hashlib
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
SOURCE = ROOT / "04_Engines/WorldForge"
EVIDENCE = ROOT / "09_Verification/worldforge"
RECEIPT = ROOT / "09_Verification/receipts/worldshell-qualification.json"


def load(path):
    return json.loads(path.read_text())


def digest(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()


def require(condition, message):
    if not condition:
        raise ValueError(message)


def verify():
    final = load(EVIDENCE / "final/execution.json")
    native = load(EVIDENCE / "WF-01-renderer.json")
    terrain = load(EVIDENCE / "WF-02-04-spatial.json")
    config = load(SOURCE / "scenes/frontier-ground.json")
    dependencies = load(EVIDENCE / "WF-01-dependencies.json")
    require(native["status"] == "passed" and native["glError"] == 0, "Substrate failed")
    require(terrain["status"] == "passed" and terrain["terrainIndependentRaySamples"] == 128
            and terrain["maximumHeightErrorMeters"] < .000005, "Terrain verification failed")
    require(final["status"] == "passed" and len(final["checks"]) == 10, "Missing commissioned browser checks")
    require(final["artifactSha256"] == digest(SOURCE / "dist/index.html"), "Browser evidence is for different HTML")
    require(dependencies["lockSHA256"] == digest(SOURCE / "package-lock.json"), "Dependency lock changed")
    require(final["platform"]["network"] == "offline" and final["platform"]["fileURL"], "Offline file proof absent")
    require(not any(final[key] for key in ("errors", "consoleErrors", "pageErrors", "requests")), "App errors or network requests")
    require("ANGLE Metal Renderer: Apple A18 Pro" in final["platform"]["gpu"] and final["platform"]["three"] == "187",
            "Hardware renderer or Three.js revision changed")
    require(config["size"] == [100, 100] and config["quality"]["initial"] == "balanced", "Canonical dimensions/profile mismatch")
    for profile in ("performance", "balanced", "fidelity"):
        measurement = final["performance"][profile]
        require(measurement["seconds"] >= 60 and len(measurement["memory"]) >= 6,
                f"Incomplete performance observation for {profile}")
    require(final["performance"]["balanced"]["fps"] >= 29.5, "Balanced performance gate missed")
    for file in final["captures"]:
        require((EVIDENCE / "final" / file).read_bytes().startswith(b"\x89PNG\r\n\x1a\n"),
                f"Missing PNG {file}")
    checks = [entry["name"] for entry in final["checks"]]
    checks += terrain["checks"] + ["HTML and lockfile digests match the tested versions"]
    return {
        "schema_version": 1, "timestamp": final["finished"], "work_order_id": "TS-WF-001",
        "work_order_revision": "1.0.0", "environment": "ComputeNode-001, macOS arm64, Chrome " + final["chrome"],
        "operation": "Qualify the private WorldShell v0.1.0 release candidate",
        "method": "Isolated Chrome and numerical terrain tests, artifact-hash verification and visual self-review",
        "input_references": ["00_MissionControl/Directives/TS-WF-001.md",
                             "04_Engines/WorldForge/scenes/frontier-ground.json",
                             "04_Engines/WorldForge/package-lock.json"],
        "artifacts": ["04_Engines/WorldForge/dist/index.html",
                      "09_Verification/worldforge/final/execution.json",
                      "09_Verification/worldforge/WF-02-04-spatial.json", "09_Verification/worldforge/review-notes.md"],
        "observed_results": [
            final["platform"]["gpu"],
            f'{final["performance"]["balanced"]["fps"]:.2f} FPS average at 1440 × 900 Balanced for a 60-second run',
            "HTML executed over file:// in an offline Chrome context with HTTP(S) requests intercepted",
            "Physical picking, transforms, semantic components, restoration and resource disposal verified"
        ],
        "errors": [],
        "corrective_actions": ["Lowered provisional ridge crests and refreshed cached shadows when selection changes visibility"],
        "status": "passed", "checks": checks,
        "next_authorized_action": "Validate an approved Visual Authority Package for the draft TS-AF-001 when supplied."
    }


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--write-receipt", action="store_true")
    args = parser.parse_args()
    value = verify()
    if args.write_receipt:
        with RECEIPT.open("x") as stream:
            stream.write(json.dumps(value, indent=2) + "\n")
    print(f"Passed {len(value['checks'])} evidence checks for {value['work_order_id']}.")


if __name__ == "__main__":
    main()
