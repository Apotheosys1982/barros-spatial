#!/usr/bin/env python3
"""Exercise contract boundaries in disposable fixtures without changing live work orders."""
from datetime import datetime, timezone
import hashlib
import json
from pathlib import Path
import shutil
import subprocess
import sys
import tempfile
import zipfile

from jsonschema import Draft202012Validator

ROOT = Path(__file__).resolve().parents[1]
PYTHON = sys.executable
NOW = datetime.now(timezone.utc).isoformat()
CHECKS = []


def require(condition, message):
    if not condition:
        raise ValueError(message)


def load(path):
    return json.loads(path.read_text())


def write(path, data):
    path.write_text(json.dumps(data, indent=2) + "\n")


def sha(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()


def lab(root, *args, error=None):
    run = subprocess.run([PYTHON, str(root / "lab.py"), *map(str, args)], cwd=root,
                         capture_output=True, text=True, timeout=20)
    if error:
        require(run.returncode != 0 and error in run.stderr, f"Expected {error}: {run.stderr or run.stdout}")
        return
    require(run.returncode == 0, run.stderr or run.stdout)
    return json.loads(run.stdout)


def check_intake(root):
    package = root / "refs"
    package.mkdir()
    image = package / "master.png"
    shutil.copyfile(ROOT / "09_Verification/receipts/webgl.png", image)
    spec = package / "spatialics.yaml"
    yaml = """schema_version: 1
package_id: QA-FIXTURE
revision: 1.0.0
concept: 'Synthetic diagnostic cuboid'
coordinate_convention: right-handed-y-up
units: m
acceptance_criteria: ['Use as an intake fixture']
components:
  - id: solid-01
    name: Diagnostic solid
    requirements: ['Use analytic dimensions']
    dimensions:
      - {axis: x, value: 1, unit: m, source: Synthetic fixture}
"""
    spec.write_text(yaml)
    manifest_path = package / "manifest.json"
    manifest = dict(schema_version=1,id="QA-FIXTURE",revision="1.0.0",issuer="BARROS Mission Control",
                    approval_id="QA-APPROVAL",frozen_at=NOW,acceptance_criteria=["Use as an intake fixture"],
                    scientific_sources=[{"title":"Analytic qualification fixture","reference":"unit-cuboid.obj"}],
                    files=[dict(path="spatialics.yaml",sha256=sha(spec),role="spatialics",media_type="text/yaml"),
                           dict(path="master.png",sha256=sha(image),role="master",media_type="image/png")])
    write(manifest_path,manifest)
    approval = root / "QA-APPROVAL.json"
    write(approval,dict(schema_version=1,kind="visual",issuer="BARROS Mission Control",subject="QA-FIXTURE",
                        revision="1.0.0",timestamp=NOW,channel_record="Synthetic test only",
                        scope=["Fixture validation"],manifest_sha256=sha(manifest_path)))
    result = lab(ROOT,"intake",package,"--approval",approval)
    require(result["component_ids"] == ["solid-01"] and result["approval_record_matched"], "Unexpected intake report")
    CHECKS.append("SpatialICS YAML, declared image, digests, component ID and synthetic approval verified")
    image.write_bytes(b"altered")
    lab(ROOT,"intake",package,error="SHA-256 mismatch")
    manifest["files"][1]["sha256"]=sha(image)
    write(manifest_path,manifest)
    lab(ROOT,"intake",package,error="Master image type mismatch")
    shutil.copyfile(ROOT / "09_Verification/receipts/webgl.png", image)
    manifest["files"][1]["sha256"]=sha(image)
    spec.write_text(yaml+"units: cm\n")
    manifest["files"][0]["sha256"]=sha(spec)
    write(manifest_path,manifest)
    lab(ROOT,"intake",package,error="Duplicate YAML keys")
    spec.write_text(yaml.replace("revision: 1.0.0","revision: 1.0.1"))
    manifest["files"][0]["sha256"]=sha(spec)
    write(manifest_path,manifest)
    lab(ROOT,"intake",package,error="ID or revision differs")
    manifest["files"][0]["path"]="../spatialics.yaml"
    write(manifest_path,manifest)
    lab(ROOT,"intake",package,error="Invalid relative file path")
    CHECKS.append("SpatialICS rejects a corrupted file, invalid image, duplicate YAML key, mismatched revision and nonlocal path")


def check_orders(root):
    shutil.copyfile(ROOT / "lab.py", root / "lab.py")
    for subject in ("01_Protocols/schemas", "03_Registries", "00_MissionControl/WorkOrders",
                    "00_MissionControl/Approvals", "09_Verification/receipts", "12_BlackBox"):
        (root / subject).mkdir(parents=True)
    shutil.copytree(ROOT / "01_Protocols/schemas", root / "01_Protocols/schemas", dirs_exist_ok=True)
    shutil.copyfile(ROOT / "03_Registries/engines.json", root / "03_Registries/engines.json")
    shutil.copyfile(ROOT / "inheritance.py", root / "inheritance.py")
    shutil.copyfile(ROOT / "03_Registries/spatial-components.json", root / "03_Registries/spatial-components.json")
    order_ref = "00_MissionControl/WorkOrders/TS-AF-001.json"
    approval_ref = "00_MissionControl/Approvals/fixture.json"
    receipt_ref = "09_Verification/receipts/fixture.json"
    order = load(ROOT / order_ref)
    write(root / order_ref, order)
    approval = dict(schema_version=1,kind="scope",issuer="BARROS Mission Control",subject=order["id"],
                    revision=order["revision"],timestamp=NOW,channel_record="Synthetic test only",
                    scope=order["authorized_scope"])
    write(root / approval_ref,approval)
    receipt = dict(schema_version=1,timestamp=NOW,work_order_id=order["id"],
                   work_order_revision=order["revision"],environment="Fixture",operation="Verification",
                   method="Synthetic fixture",input_references=[],artifacts=[],observed_results=["Fixture passed"],
                   errors=[],corrective_actions=[],status="passed",checks=["Fixture checked"],next_authorized_action="None")
    write(root / receipt_ref,receipt)

    def move(target, ref, error=None):
        return lab(root,"transition",order_ref,target,"--reason","Synthetic lifecycle test",
                   "--evidence",ref,error=error)

    move("passed",receipt_ref,error="Transition not allowed")
    for target, ref in [("authorized",approval_ref),("in_progress",approval_ref),("verification_pending",receipt_ref)]:
        require(move(target, ref)["state"] == target, f"Transition did not reach {target}")
    invalid = dict(receipt,work_order_revision="9.0.0")
    write(root / receipt_ref,invalid)
    move("passed",receipt_ref,error="disposition")
    write(root / receipt_ref,receipt)
    require(move("passed",receipt_ref)["state"] == "passed","Passing receipt was rejected")
    move("released",approval_ref,error="Approval does not match")
    release_ref = "00_MissionControl/Approvals/release.json"
    write(root / release_ref,dict(approval,kind="release",scope=["Fixture distribution"]))
    move("released",release_ref,error="missing file")
    from inheritance_fixture import fixture
    fixture(root,order)
    require(move("released",release_ref)["release_authorization"] == release_ref,"Release approval lost")
    CHECKS.append("Work-order state machine accepts scoped approval and matching receipts, rejects skipped gates and wrong approvals")
    journal=root / "12_BlackBox/events.jsonl"
    event=dict(schema_version=1,timestamp=NOW,work_order_id=order["id"],execution_environment="fixture",
               operation="Synthetic BlackBox record",input_references=[],method="Acceptance harness",artifacts=[],
               observed_results=["Fixture"],errors=[],corrective_actions=[],verification_status="passed",
               next_authorized_action="None")
    fixture=root / "event.json"
    write(fixture,event)
    lab(root,"record-event",fixture)
    write(fixture,dict(event,timestamp="2000-01-01T00:00:00+00:00"))
    lab(root,"record-event",fixture,error="precedes")
    require(json.loads(journal.read_text()) == event,"BlackBox append differs from validated source")
    CHECKS.append("BlackBox accepts a validated record, rejects out-of-order timestamp and preserves journal bytes")


def check_mesh(root):
    tool=ROOT / "04_Engines/GeometryForge/inspect_obj.py"
    source=ROOT / "09_Verification/fixtures/unit-cuboid.obj"

    def run(path):
        return subprocess.run([PYTHON,str(tool),str(path),"--units","m"],capture_output=True,text=True,timeout=10)

    closed=json.loads(run(source).stdout)
    require(closed["extents"] == [1,2,3] and closed["signed_volume_if_closed"] == 6.0
            and closed["oriented_closed_edge_incidence"] and closed["edge_connected_components"] == 1
            and closed["triangles"] == 12, "Closed cuboid differs from analytic dimensions, signed volume or topology")
    open_mesh=root / "open.obj"
    open_mesh.write_text("\n".join(source.read_text().splitlines()[:-1])+"\n")
    opened=json.loads(run(open_mesh).stdout)
    require(opened["boundary_edges"] == 3 and opened["signed_volume_if_closed"] is None,"Open face was missed")
    invalid=root / "invalid.obj"
    invalid.write_text(source.read_text()+"f 1 2 100\n")
    result=run(invalid)
    require(result.returncode and "invalid vertex index" in result.stderr,"Out-of-range OBJ index was missed")
    CHECKS.append("Analytic 1×2×3 cuboid measures 6 m³, missing face has three boundary edges, invalid OBJ index is rejected")


def check_zip(root):
    payload = b"controlled source artifact\n"
    archive = root / "fixture.zip"
    total = hashlib.sha256(payload).hexdigest()
    for data, error in [(payload, None), (b"tampered", "checksum mismatch")]:
        with zipfile.ZipFile(archive, "w") as writer:
            writer.writestr("fixture.txt", data)
            writer.writestr("SHA256SUMS", f"{total}  fixture.txt\n")
        lab(ROOT,"verify-zip",archive,error=error)
    CHECKS.append("ZIP manifest verifies controlled bytes and rejects a tampered entry")


def check_registries():
    registry=ROOT / "03_Registries"
    engines=load(registry / "engines.json")["engines"]
    expected={"AssetForge","GeometryForge","MaterialForge","RigForge","RenderForge","SimulationForge",
              "VectorForge","BrowserForge","VerificationForge","BlackBox"}
    require(expected <= engines.keys(), "Engine registry lost an engine from the bootstrap directive")
    capabilities=load(registry / "capabilities.json")["capabilities"]
    for name, engine in engines.items():
        require(set(engine["qualified_capabilities"]) <= capabilities.keys(),f"Unknown capability for {name}")
        require(engine["contract"] is None or (ROOT / engine["contract"]).is_file(),f"Missing contract for {name}")
    for capability, entry in capabilities.items():
        require(capability in engines[entry["engine"]]["qualified_capabilities"],f"Capability owner mismatch for {capability}")
        require((ROOT / entry["contract"]).is_file() and (ROOT / entry["receipt"]).is_file(),
                f"Missing contract or receipt for {capability}")
    experiments=load(registry / "experiments.json")["experiments"]
    expected_ids={f"EXP-{number:03d}" for number in range(1,8)} | {"AF-EXP-001"}
    require(len(experiments)==8 and {item["id"] for item in experiments} == expected_ids,
            "FrontierLab and AssetForge experiment identities differ from requirements")
    CHECKS.append("All engine, capability and experiment identities reconcile with the directive and evidence references")


def main():
    out = Path(sys.argv[1])
    receipt = dict(schema_version=1,timestamp=NOW,work_order_id="TS-BOOT-001",work_order_revision="1.0.0",
                   environment="ComputeNode-001",operation="Bootstrap contract and evidence verification",
                   method="python3 09_Verification/acceptance.py",
                   input_references=["01_Protocols/schemas","09_Verification/fixtures","12_BlackBox/state.json"],
                   artifacts=[],observed_results=["Controlled fixtures and independent recorded execution checks"],
                   errors=[],corrective_actions=[],status="failed",checks=CHECKS,
                   next_authorized_action="Review verification and create the local initialization tag.")
    try:
        schemas=list((ROOT / "01_Protocols/schemas").glob("*.schema.json"))
        for path in schemas:
            Draft202012Validator.check_schema(load(path))
        CHECKS.append(f"{len(schemas)} JSON Schemas conform to Draft 2020-12")
        state=lab(ROOT,"resume")
        require(state["node"] == "ComputeNode-001", "Recovered checkpoint refers to a different node")
        CHECKS.append("Checkpoint, work orders, referenced digests, receipts and BlackBox journal validate")
        for path in (ROOT / "00_MissionControl/WorkOrders").glob("*.json"):
            lab(ROOT,"validate","work-order",path)
        for path in (ROOT / "00_MissionControl/Approvals").glob("*.json"):
            lab(ROOT,"validate","approval",path)
        with tempfile.TemporaryDirectory(prefix="barros-acceptance-") as temporary:
            root=Path(temporary)
            check_intake(root)
            check_orders(root)
            check_mesh(root)
            check_zip(root)
        check_registries()
        raw=load(ROOT / "09_Verification/receipts/webgl.json")
        require(raw["status"]=="passed" and all("Metal" in r["renderer"] for r in raw["observed"]),"Missing hardware render receipt")
        recovery=load(ROOT / "09_Verification/receipts/codex-recovery.json")
        require(recovery["status"]=="passed" and recovery["checkpoint_command_observed"]
                and recovery["skill_read_observed"],"Fresh Codex recovery was not verified")
        final=load(ROOT / "09_Verification/receipts/codex-recovery-final.json")
        require(final["status"]=="passed" and final["checkpoint_command_observed"] and final["skill_read_observed"],
                "Final Codex recovery was not verified")
        actual=final["recovered"]
        bootstrap=load(ROOT / "09_Verification/fixtures/bootstrap-checkpoint.json")
        active=bootstrap["active_work_orders"][0]
        require(actual["active_order_id"]==active["id"] and actual["active_order_state"]==active["state"]
                and actual["last_verified_execution"]==bootstrap["last_verified_execution"]
                and actual["next_authorized_action"]==bootstrap["next_authorized_action"],
                "Final Codex rehearsal differs from the bootstrap checkpoint")
        CHECKS.append("Hardware WebGL1/WebGL2 receipts and both passing clean-session skill invocations verified")
        receipt["status"]="passed"
    except (ValueError,OSError,KeyError,subprocess.SubprocessError) as error:
        receipt["errors"].append(str(error))
    write(out,receipt)
    print(f"{receipt['status']}: {len(CHECKS)} checks")
    return 0 if receipt["status"] == "passed" else 1


if __name__ == "__main__":
    raise SystemExit(main())
