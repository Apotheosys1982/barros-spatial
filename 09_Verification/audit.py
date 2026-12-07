#!/usr/bin/env python3
"""Capture only machine, tool and authorized repository diagnostics."""
from datetime import datetime, timezone
from importlib import metadata
import json
import os
from pathlib import Path
import shutil
import subprocess

ROOT = Path(__file__).resolve().parents[1]


def probe(*command):
    run = subprocess.run(command, cwd=ROOT, text=True, capture_output=True, timeout=25)
    return {"method": list(command), "exit": run.returncode, "stdout": run.stdout.strip(), "stderr": run.stderr.strip()}


commands = [
    ("sw_vers",), ("uname", "-m"),
    ("sysctl", "hw.model", "hw.physicalcpu", "hw.logicalcpu", "hw.perflevel0.physicalcpu",
     "hw.perflevel1.physicalcpu", "hw.memsize", "machdep.cpu.brand_string"),
    ("system_profiler", "SPDisplaysDataType"), ("vm_stat",), ("sysctl", "vm.swapusage"),
    ("memory_pressure",), ("df", "-h", "."), ("python3", "--version"), ("node", "--version"),
    ("npm", "--version"), ("git", "--version"), ("brew", "--version"), ("uv", "--version"),
    ("ruby", "-rpsych", "-e", "puts [RUBY_VERSION,Psych::VERSION]"), ("codex", "--version"),
    ("xcrun", "--find", "swift"), ("ffmpeg", "-version"),
]
browser_apps = ("Google Chrome", "Safari", "Firefox", "Microsoft Edge", "Chromium")
developer_apps = ("Blender", "FreeCAD", "MeshLab", "PrusaSlicer")
installed = {}
for app in (*browser_apps, *developer_apps):
    plist = Path(f"/Applications/{app}.app/Contents/Info.plist")
    if plist.is_file():
        installed[app] = probe("/usr/libexec/PlistBuddy", "-c", "Print CFBundleShortVersionString", str(plist))
interpreters = ["/usr/bin/python3", "/opt/homebrew/bin/python3.13", "/opt/homebrew/bin/python3.14"]
packages = ("yaml", "jsonschema", "numpy", "torch", "mlx", "trimesh", "manifold3d", "playwright")
packages_code = f"import importlib.util as u, sys; print(sys.version.split()[0]); print({{n:bool(u.find_spec(n)) for n in {packages!r}}})"
mlx = probe("python3", "-c",
            "import mlx.core as m; o=m.add(m.array([1,2]),m.array([3,4]),stream=m.gpu); "
            "m.eval(o); assert o.tolist()==[4,6]; print(m.default_device(),m.metal.is_available(),o.tolist())")
audit = {
    "timestamp": datetime.now(timezone.utc).isoformat(), "work_order_id": "TS-BOOT-001",
    "execution_environment": "local macOS / ComputeNode-001",
    "measurements": [probe(*cmd) for cmd in commands],
    "installed_apps_in_standard_location": installed,
    "apps_not_found_in_standard_location": [app for app in (*browser_apps, *developer_apps) if app not in installed],
    "interpreters": [probe(path, "-c", packages_code) for path in interpreters if Path(path).is_file()],
    "tool_paths": {name: shutil.which(name) for name in ("node", "npm", "git", "brew", "uv", "port", "conda",
                   "micromamba", "blender", "meshlabserver", "assimp", "gltf-transform", "cmake", "ffmpeg",
                   "chromedriver", "safaridriver", "playwright", "codex")},
    "active_python_environment": {key: bool(os.getenv(key)) for key in ("VIRTUAL_ENV", "CONDA_PREFIX")},
    "repository_virtual_environments": [str(path.parent.relative_to(ROOT)) for path in ROOT.rglob("pyvenv.cfg")],
    "selected_package_versions": {name: metadata.version(name) for name in ("jsonschema", "mlx")},
    "mlx_gpu_arithmetic": mlx,
    "observed_execution_permissions": ["Read machine diagnostics", "Write inside the isolated lab",
                                      "Initialize local Git", "Launch child processes and Chrome",
                                      "HTTPS read of public upstream metadata"],
    "scope": "Standard app locations, current PATH and interpreters, local workspace only"
}
out = ROOT / "09_Verification/receipts/environment.json"
out.write_text(json.dumps(audit, indent=2) + "\n")
print(out.relative_to(ROOT))
