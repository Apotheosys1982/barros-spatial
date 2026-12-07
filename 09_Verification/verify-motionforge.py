#!/usr/bin/env python3
"""Check commissioning evidence against the distributable MotionForge HTML."""
import argparse
import hashlib
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
EVIDENCE = ROOT / "09_Verification/motionforge"
ARTIFACT = ROOT / "04_Engines/WorldForge/dist/index.html"
RECEIPT = ROOT / "09_Verification/receipts/motionforge-qualification.json"
BASELINE_SHA = "105e8728be68bd2bc28e8ef02e870cf263f14bac"


def read(relative):
    return json.loads((EVIDENCE / relative).read_text())


def require(condition, statement):
    if not condition:
        raise ValueError(statement)


def verify():
    digest = hashlib.sha256(ARTIFACT.read_bytes()).hexdigest()
    physical = read("physics-final.json")
    qa = read("final/browser-qa.json")
    clip = read("final/clip-probe.json")["streams"][0]
    trace = read("final/motion-trace.json")
    regression = read("worldshell-regression.json")
    performance = read("benchmark/performance.json")
    require(physical["status"] == "passed" and len(physical["checks"]) == 8, "Missing numerical collision evidence")
    require(qa["status"] == "passed" and qa["sha256"] == digest and len(qa["checks"]) == 9,
            "QA did not pass for the shipped HTML")
    require(not any(qa[key] for key in ("errors", "consoleErrors", "externalRequests")), "Browser reported errors or network use")
    require(regression["status"] == "passed" and regression["sha256"] == digest, "WorldShell regression proof missing")
    require(clip["width"] == 1440 and clip["height"] == 900 and int(clip["nb_read_frames"]) > 190 and
            list(dict.fromkeys(item["mode"] for item in trace)) == ["first", "third", "flight", "director"],
            "Live WebM or camera trace is incomplete")
    require(performance["status"] == "passed" and all(test["seconds"] >= 60 for test in performance["sessions"].values()),
            "Missing sustained measured frame timings")
    baseline, director, live = (performance["sessions"][name] for name in ("worldshellBaseline", "motionDirector", "motionLive"))
    require(director["artifactSha256"] == digest and live["artifactSha256"] == digest, "Performance was measured on another artifact")
    require(director["render"] == baseline["render"], "Baseline and Director render budgets are different")
    require(director["fps"] >= baseline["fps"] * .95 and live["fps"] >= 29.5, "Sustained performance gate missed")
    checks = physical["checks"] + [entry["name"] for entry in qa["checks"] + regression["checks"]]
    checks += ["Decoded 1440 × 900 recording and four-mode trace", "Sustained matched baseline, Director and live runs checked"]
    return {
        "schema_version": 1, "timestamp": performance["finished"], "work_order_id": "TS-MF-001",
        "work_order_revision": "1.0.0", "environment": "ComputeNode-001 / local macOS / Chrome " + qa["chrome"],
        "operation": "Qualify the MotionForge v0.1.0 private candidate",
        "method": "Numerical fixed-step tests, offline Chrome input and live capture, WorldShell regression, serial 60-second performance comparison",
        "input_references": ["00_MissionControl/Directives/TS-MF-001.md", BASELINE_SHA, "04_Engines/MotionForge/controller.json"],
        "artifacts": ["04_Engines/WorldForge/dist/index.html",
                      "09_Verification/motionforge/final/motionforge-worldshell.webm",
                      "09_Verification/motionforge/final/browser-qa.json",
                      "09_Verification/motionforge/benchmark/performance.json"],
        "observed_results": [
            f"Director {director['fps']:.2f} FPS versus baseline {baseline['fps']:.2f} FPS at matched render workload",
            f"Live physical player circuit {live['fps']:.2f} FPS, p95 {live['p95Ms']:.2f} ms",
            f"Decoded {clip['nb_read_frames']} captured frames across the four observed modes",
            "Actual pointer-lock entry and Escape release; registered capsule collision and third-person obstruction passed"
        ],
        "errors": [], "corrective_actions": ["Validated controller overrides before scene replacement and verified malformed time-step input rejection."],
        "status": "passed", "checks": checks,
        "next_authorized_action": "Await Mission Control experiential acceptance and the approved TS-AF-001 Visual Authority Package."
    }


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--write-receipt", action="store_true")
    args = parser.parse_args()
    result = verify()
    if args.write_receipt:
        with RECEIPT.open("x") as stream:
            stream.write(json.dumps(result, indent=2) + "\n")
    print(f"{len(result['checks'])} evidence checks passed for {result['work_order_id']}.")


if __name__ == "__main__":
    main()
