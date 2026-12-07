#!/usr/bin/env python3
"""Check commissioning evidence against the distributable MotionForge HTML."""
import argparse
import hashlib
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
EVIDENCE = ROOT / "09_Verification/motionforge"
ARTIFACT = ROOT / "04_Engines/WorldForge/dist/index.html"
RECEIPTS = ROOT / "09_Verification/receipts"
RC2_EVIDENCE = EVIDENCE / "rc2"
BASELINE_SHA = "105e8728be68bd2bc28e8ef02e870cf263f14bac"


def read(relative, evidence=EVIDENCE):
    return json.loads((evidence / relative).read_text())


def sha256(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()


def require(condition, statement):
    if not condition:
        raise ValueError(statement)


def verify_rc2_inputs(digest):
    binding = read("source-binding.json", RC2_EVIDENCE)
    source_hashes = binding["files"]
    source_id = hashlib.sha256(json.dumps(source_hashes, sort_keys=True, separators=(",", ":")).encode()).hexdigest()
    require(source_id == binding["source_set_sha256"] and digest == binding["html_sha256"], "RC.2 source binding changed")
    for path, recorded in source_hashes.items():
        require(sha256(ROOT / path) == recorded, f"RC.2 build input changed: {path}")
    tests = read("test-sources.json", RC2_EVIDENCE)
    for path, recorded in tests.items():
        require(sha256(ROOT / path) == recorded, f"RC.2 verification input changed: {path}")
    acquisition = read("recovered/acquisition.json", RC2_EVIDENCE)
    original = read("recovered/browser-qa.json", RC2_EVIDENCE)
    require(original["status"] == "passed" and original["sha256"] == digest
            and acquisition["artifact_sha256"] == digest
            and acquisition["observed_execution_at"] == original["finished"],
            "Original capture is not bound to RC.2 HTML")
    for name, evidence in acquisition["files"].items():
        path = RC2_EVIDENCE / "recovered" / name
        require(sha256(path) == evidence["sha256"] and path.stat().st_size == evidence["bytes"],
                f"Recovered evidence changed: {name}")
    return binding


def verify(*, rc2=False):
    digest = sha256(ARTIFACT)
    evidence = RC2_EVIDENCE if rc2 else EVIDENCE
    screenshots = "qualification" if rc2 else "final"
    physics = "physics.json" if rc2 else "physics-final.json"
    physical = read(physics, evidence)
    qa = read(f"{screenshots}/browser-qa.json", evidence)
    clip = read(f"{screenshots}/clip-probe.json", evidence)["streams"][0]
    trace = read(f"{screenshots}/motion-trace.json", evidence)
    regression = read("worldshell-regression.json", evidence)
    performance = read("benchmark/performance.json", evidence)
    binding = verify_rc2_inputs(digest) if rc2 else None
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
    if binding:
        click = next(check["detail"] for check in qa["checks"] if check["name"].startswith("Click-lock at the center"))
        require(click["locked"] and click["reticle"] == {"visible": True, "x": 0, "y": 0} and not click["released"],
                "Centered pointer lock or release evidence is missing")
        picked = next(check for check in regression["checks"] if check["name"].startswith("Locked E interaction"))
        movement = next(check["movement"] for check in regression["checks"] if check["name"].startswith("Real WASD"))
        require(picked["expected"] == "SurveyCore" and set(movement) == {"first", "third", "flight", "director"}
                and all(set(keys) == {"w", "a", "s", "d"} for keys in movement.values()),
                "Center raycast or per-mode WASD evidence is incomplete")
        require(baseline["artifactSha256"] == binding["worldshell_baseline_sha256"]
                and performance["started"] > binding["captured_at"], "RC.2 requires a newly executed, pinned baseline comparison")
    checks = physical["checks"] + [entry["name"] for entry in qa["checks"] + regression["checks"]]
    checks += ["Decoded 1440 × 900 recording and four-mode trace", "Sustained matched baseline, Director and live runs checked"]
    if binding:
        checks += ["Recovered artifacts match original file digests and RC.2 HTML",
                   "RC.2 offline build inputs and verification sources match their recorded hashes"]
    evidence_prefix = evidence.relative_to(ROOT)
    return {
        "schema_version": 1, "timestamp": max(performance["finished"], regression["finished"]),
        "work_order_id": "TS-MF-001-RQ-001" if rc2 else "TS-MF-001",
        "work_order_revision": "1.0.0", "environment": "ComputeNode-001 / local macOS / Chrome " + qa["chrome"],
        "operation": "Requalify the MotionForge v0.1.0 RC.2 private candidate" if rc2 else "Qualify the MotionForge v0.1.0 private candidate",
        "method": "Numerical fixed-step tests, offline Chrome input and live capture, WorldShell regression, serial 60-second performance comparison",
        "input_references": [
            "00_MissionControl/Directives/TS-MF-001-RQ-001.md" if rc2 else "00_MissionControl/Directives/TS-MF-001.md",
            BASELINE_SHA, "04_Engines/MotionForge/controller.json"
        ] + ([str(evidence_prefix / "source-binding.json")] if rc2 else []),
        "artifacts": ["04_Engines/WorldForge/dist/index.html",
                      str(evidence_prefix / screenshots / "motionforge-worldshell.webm"),
                      str(evidence_prefix / screenshots / "browser-qa.json"),
                      str(evidence_prefix / "benchmark/performance.json")],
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
    parser.add_argument("--rc2", action="store_true", help="Validate RC.2 evidence")
    parser.add_argument("--write-receipt", action="store_true")
    args = parser.parse_args()
    result = verify(rc2=args.rc2)
    if args.write_receipt:
        output = RECEIPTS / ("motionforge-rc2-qualification.json" if args.rc2 else "motionforge-qualification.json")
        with output.open("x") as stream:
            stream.write(json.dumps(result, indent=2) + "\n")
    print(f"{len(result['checks'])} evidence checks passed for {result['work_order_id']}.")


if __name__ == "__main__":
    main()
