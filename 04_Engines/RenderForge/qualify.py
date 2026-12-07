#!/usr/bin/env python3
"""Run the Chrome probe headlessly and independently check the readback."""
import argparse
import base64
import json
import os
from pathlib import Path
import re
import subprocess
import tempfile
import time
from datetime import datetime, timezone

CHROME = "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
PROBE = Path(__file__).with_name("probe.html")


def snapshot():
    commands = [["vm_stat"], ["sysctl", "vm.swapusage"], ["memory_pressure"], ["df", "-h", "."]]
    return { " ".join(cmd): subprocess.check_output(cmd, text=True).strip() for cmd in commands }


def verify(observed):
    if [entry.get("context") for entry in observed] != ["webgl2", "webgl"]:
        raise ValueError("Expected separate WebGL2 and WebGL readbacks")
    for entry in observed:
        context = entry["context"]
        if "error" in entry:
            raise ValueError(f"{context}: {entry['error']}")
        if entry["glError"] != 0 or not entry["shaderProgramLinked"] or entry["triangles"] != 12:
            raise ValueError(f"{context}: indexed draw or shader failure")
        if entry["depthOn"] != [52, 175, 204, 255] or entry["depthOff"] != [196, 102, 65, 255]:
            raise ValueError(f"{context}: depth occlusion control failed")
        histogram = entry["histogram"]
        background = histogram.get("14,23,37,255", 0)
        if sum(histogram.values()) != 65536 or not 39000 < background < 58000:
            raise ValueError(f"{context}: unexpected framebuffer coverage")
        visible = [count for key, count in histogram.items() if key != "14,23,37,255" and count > 80]
        if len(visible) != 3:
            raise ValueError(f"{context}: expected front, top, and side colours")


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("receipt", type=Path)
    parser.add_argument("--chrome", default=CHROME)
    args = parser.parse_args()
    args.receipt.parent.mkdir(parents=True, exist_ok=True)
    started = time.monotonic()
    receipt = {
        "timestamp": datetime.now(timezone.utc).isoformat(), "work_order_id": "TS-BOOT-001",
        "environment": "ComputeNode-001", "operation": "Local Chrome indexed rendering qualification",
        "input_references": ["04_Engines/RenderForge/probe.html"], "artifacts": [],
        "status": "failed", "checks": [], "errors": [], "resources_before": snapshot()
    }
    try:
        receipt["browser"] = subprocess.check_output([args.chrome, "--version"], text=True, timeout=15).strip()
        with tempfile.TemporaryDirectory(prefix="barros-chrome-") as profile:
            flags = [
                "--headless", "--dump-dom", "--no-first-run", "--no-default-browser-check",
                "--disable-background-networking", "--disable-component-update",
                "--disable-sync", "--disable-software-rasterizer", "--no-proxy-server",
            ]
            receipt["method"] = "Chrome CLI --dump-dom with a temporary user profile and file URL"
            receipt["flags"] = flags
            run = subprocess.run(
                ["/usr/bin/time", "-l", args.chrome, *flags, f"--user-data-dir={profile}", PROBE.resolve().as_uri()],
                capture_output=True, text=True, timeout=35
            )
            receipt["chrome_exit_code"] = run.returncode
            receipt["stderr"] = run.stderr.replace(profile, "<temporary-profile>")
            peak = re.search(r"(\d+)\s+maximum resident set size", run.stderr)
            receipt["chrome_reported_max_rss_bytes"] = int(peak[1]) if peak else None
            match = re.search(r'<pre id="receipt">(.*?)</pre>', run.stdout, flags=re.S)
            if run.returncode or not match:
                raise ValueError("Chrome did not return the probe result")
            import html
            data = json.loads(html.unescape(match[1]))
            receipt["observed"] = data["results"]
            verify(data["results"])
            png = base64.b64decode(data["png"], validate=True)
            if not png.startswith(b"\x89PNG\r\n\x1a\n"):
                raise ValueError("Browser framebuffer capture is not PNG")
            image = args.receipt.with_suffix(".png")
            image.write_bytes(png)
            receipt["artifacts"].append(str(image))
            receipt["checks"] = ["WebGL and WebGL2 contexts", "GLSL compile and link", "indexed cuboid draw",
                                 "depth on/off reference pixels", "full framebuffer histogram", "Chrome PNG capture"]
            receipt["status"] = "passed"
    except (OSError, ValueError, TypeError, subprocess.SubprocessError) as error:
        receipt["errors"].append(str(error))
    receipt["duration_seconds"] = round(time.monotonic() - started, 3)
    receipt["resources_after"] = snapshot()
    args.receipt.write_text(json.dumps(receipt, indent=2) + "\n")
    print(f"{receipt['status']}: {args.receipt}")
    return 0 if receipt["status"] == "passed" else 1


if __name__ == "__main__":
    raise SystemExit(main())
