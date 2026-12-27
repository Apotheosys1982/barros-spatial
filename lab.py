#!/usr/bin/env python3
"""Local TERMINUS Spatial contract validation, state recovery and exchange."""
import argparse
import sys
import photographic
from datetime import datetime, timezone
import fcntl
import hashlib
import json
import math
from pathlib import Path, PurePosixPath
import subprocess
import tempfile
import zipfile

from jsonschema import Draft202012Validator, FormatChecker

ROOT = Path(__file__).resolve().parent
SCHEMAS = ROOT / "01_Protocols/schemas"
STATE = ROOT / "12_BlackBox/state.json"
ENGINES = ROOT / "03_Registries/engines.json"
ORDERS = ROOT / "00_MissionControl/WorkOrders"
APPROVALS = ROOT / "00_MissionControl/Approvals"
RECEIPTS = ROOT / "09_Verification/receipts"
TRANSITIONS = {
    "draft": {"authorized"},
    "authorized": {"in_progress", "blocked", "archived"},
    "in_progress": {"blocked", "verification_pending"},
    "blocked": {"authorized", "in_progress", "archived"},
    "verification_pending": {"blocked", "rejected", "passed"},
    "rejected": {"in_progress", "archived"},
    "passed": {"released", "archived"},
    "released": {"archived"},
}
SCHEMA_NAMES = sorted(path.name.split(".")[0] for path in SCHEMAS.glob("*.schema.json"))


def unique_object(pairs):
    value = {}
    for key, field in pairs:
        if key in value:
            raise ValueError(f"Duplicate JSON key: {key}")
        value[key] = field
    return value


def invalid_constant(value):
    raise ValueError(f"Invalid JSON constant: {value}")


def finite_float(value):
    number = float(value)
    if not math.isfinite(number):
        raise ValueError(f"Number outside finite JSON range: {value}")
    return number


def parse_json(source):
    return json.loads(source, object_pairs_hook=unique_object,
                      parse_constant=invalid_constant, parse_float=finite_float)


def read_json(path):
    return parse_json(path.read_text(encoding="utf-8"))


def dump(value):
    return json.dumps(value, indent=2, ensure_ascii=False, allow_nan=False) + "\n"


def validate(contract, value):
    schema = read_json(SCHEMAS / f"{contract}.schema.json")
    validator = Draft202012Validator(schema, format_checker=FormatChecker())
    error = next(validator.iter_errors(value), None)
    if error:
        raise ValueError(f"{contract} {error.json_path}: {error.message}")
    if contract == "work-order":
        if value["assigned_engine"] not in read_json(ENGINES)["engines"]:
            raise ValueError(f"Unknown assigned engine: {value['assigned_engine']}")
        photographic.validate_order(value)
        previous = "draft"
        for event in value["history"]:
            if event["from"] != previous or event["to"] not in TRANSITIONS.get(previous, set()):
                raise ValueError("Work-order history has an invalid transition")
            previous = event["to"]
        if value["state"] != previous:
            raise ValueError("Work-order state disagrees with transition history")
    return value


def digest(path):
    with path.open("rb") as source:
        return hashlib.file_digest(source, "sha256").hexdigest()


def safe_file(root, name):
    safe = PurePosixPath(name)
    if (
        safe.is_absolute() or not safe.parts or ".." in safe.parts or safe.as_posix() != name
        or "\\" in name or ":" in name or any(ord(char) < 32 for char in name)
        or any(part.casefold() == ".git" for part in safe.parts)
    ):
        raise ValueError(f"Invalid relative file path: {name!r}")
    path = root
    for part in safe.parts:
        path = path / part
        if path.is_symlink():
            raise ValueError(f"Symlink refused: {name}")
    if not path.is_file():
        raise ValueError(f"Missing regular file: {name}")
    return path


def verify_hash(path, expected):
    if digest(path) != expected:
        raise ValueError(f"SHA-256 mismatch: {path.name}")


def intake(package, approval_path=None):
    package = package.resolve()
    manifest_path = safe_file(package, "manifest.json")
    manifest = validate("visual-authority", read_json(manifest_path))
    names = {"manifest.json"}
    specs = []
    masters = 0
    for entry in manifest["files"]:
        name = entry["path"]
        if name.casefold() in names:
            raise ValueError(f"Duplicate package path: {name}")
        names.add(name.casefold())
        path = safe_file(package, name)
        verify_hash(path, entry["sha256"])
        if entry["role"] == "spatialics":
            specs.append(path)
        if entry["role"] == "master":
            media = subprocess.check_output(["file", "-b", "--mime-type", str(path)], text=True, timeout=10).strip()
            if not media.startswith("image/") or media != entry["media_type"]:
                raise ValueError(f"Master image type mismatch: {name}")
            masters += 1
    if len(specs) != 1 or not masters:
        raise ValueError("Expected exactly one SpatialICS document and at least one master image")
    for path in package.rglob("*"):
        if path.is_symlink():
            raise ValueError(f"Symlink refused: {path.relative_to(package)}")
        if not path.is_dir() and path.relative_to(package).as_posix().casefold() not in names:
            raise ValueError(f"Package contains undeclared data: {path.relative_to(package)}")
    if specs[0].stat().st_size > 1024 * 1024:
        raise ValueError("SpatialICS YAML exceeds the 1 MiB intake limit")
    parse = subprocess.run(
        ["ruby", str(ROOT / "01_Protocols/parse-spatialics.rb")],
        input=specs[0].read_bytes(), capture_output=True, timeout=15, check=False
    )
    if parse.returncode:
        raise ValueError(f"SpatialICS YAML rejected: {parse.stderr.decode(errors='replace').splitlines()[0]}")
    spec = validate("spatialics", parse_json(parse.stdout))
    if (spec["package_id"], spec["revision"]) != (manifest["id"], manifest["revision"]):
        raise ValueError("SpatialICS ID or revision differs from the manifest")
    if spec["acceptance_criteria"] != manifest["acceptance_criteria"]:
        raise ValueError("SpatialICS acceptance criteria differ from the manifest")
    ids = [component["id"] for component in spec["components"]]
    if len(ids) != len(set(ids)):
        raise ValueError("SpatialICS component IDs must be unique")
    if approval_path:
        approval = validate("approval", read_json(approval_path))
        if (approval["kind"], approval["subject"], approval["revision"], approval_path.stem) != (
            "visual", manifest["id"], manifest["revision"], manifest["approval_id"]
        ):
            raise ValueError("Visual approval does not match the package")
        verify_hash(manifest_path, approval.get("manifest_sha256"))
    return {"id": manifest["id"], "revision": manifest["revision"], "files": len(manifest["files"]),
            "manifest_sha256": digest(manifest_path), "approval_record_matched": bool(approval_path),
            "component_ids": ids}


def resume():
    state = validate("state", read_json(STATE))
    entries = list(state["active_work_orders"])
    if "last_completed_work_order" in state:
        entries.append(state["last_completed_work_order"])
    for entry in entries:
        order = validate("work-order", read_json(safe_file(ROOT, entry["file"])))
        if (order["id"], order["state"]) != (entry["id"], entry["state"]):
            raise ValueError("Checkpoint and work-order state disagree")
        for event in order["history"]:
            for ref in event["evidence"]:
                verify_hash(safe_file(ROOT, ref["path"]), ref["sha256"])
    for field in ("experiment_registry", "available_engines", "last_verified_execution"):
        safe_file(ROOT, state[field])
    receipt = validate("receipt", read_json(ROOT / state["last_verified_execution"]))
    if receipt["status"] != "passed":
        raise ValueError("Last verified execution lacks a passing receipt")
    journal = ROOT / "12_BlackBox/events.jsonl"
    for line in journal.read_text(encoding="utf-8").splitlines():
        event = parse_json(line)
        # The immutable MF-ALP-012 release journaled its publication label in
        # the status field. Read that historical observation conservatively.
        # All new writes and other journal entries retain strict validation.
        if (isinstance(event, dict) and event.get("work_order_id") == "MF-ALP-012"
                and event.get("timestamp") == "2026-12-20T17:38:57.757043+00:00"
                and event.get("verification_status") == "published reference"):
            event["verification_status"] = "observed"
        validate("event", event)
    return state


def atomic_write(path, value):
    with tempfile.NamedTemporaryFile(mode="w", encoding="utf-8", dir=path.parent, delete=False) as temporary:
        name = Path(temporary.name)
        try:
            temporary.write(dump(value))
            temporary.flush()
            name.replace(path)
        finally:
            name.unlink(missing_ok=True)


def transition(path, target, reason, evidence):
    if path.is_symlink():
        raise ValueError("Work-order symlinks are unsupported")
    path = path.resolve()
    if path.parent != ORDERS:
        raise ValueError("Transitions require a work order in 00_MissionControl/WorkOrders")
    with (ORDERS / ".transition.lock").open("a", encoding="utf-8") as lock:
        fcntl.flock(lock, fcntl.LOCK_EX)
        order = validate("work-order", read_json(path))
        if target in {"authorized", "in_progress", "verification_pending", "passed", "released"}:
            photographic.intake(order)
        if target in {"passed", "released"}:
            photographic.verify(order, sys.modules[__name__])
        source = order["state"]
        if target not in TRANSITIONS.get(source, set()):
            raise ValueError(f"Transition not allowed: {source} → {target}")
        evidence_path = safe_file(ROOT, evidence)
        if target in {"authorized", "in_progress", "released"}:
            kind = "release" if target == "released" else "scope"
            approval_path = evidence_path if target != "in_progress" else safe_file(ROOT, order["scope_approval"] or "")
            if approval_path.parent != APPROVALS:
                raise ValueError("Expected a Mission Control approval under Approvals")
            approval = validate("approval", read_json(approval_path))
            if (approval["kind"], approval["subject"], approval["revision"]) != (kind, order["id"], order["revision"]):
                raise ValueError("Approval does not match work-order ID, revision and action")
            if kind == "scope" and approval["scope"] != order["authorized_scope"]:
                raise ValueError("Scope approval must match the work-order scope")
            if kind == "release":
                from inheritance import verify
                verify(ROOT, order)
            order["release_authorization" if kind == "release" else "scope_approval"] = approval_path.relative_to(ROOT).as_posix()
        if target in {"passed", "rejected"}:
            if evidence_path.parent != RECEIPTS:
                raise ValueError("Expected a verification receipt under 09_Verification/receipts")
            receipt = validate("receipt", read_json(evidence_path))
            status = "passed" if target == "passed" else "failed"
            if (receipt["work_order_id"], receipt["work_order_revision"], receipt["status"]) != (
                order["id"], order["revision"], status
            ):
                raise ValueError("Verification receipt does not match work-order ID, revision and disposition")
            if not receipt["checks"] or (status == "passed" and receipt["errors"]):
                raise ValueError("Verification receipt must contain checks and resolve blocking errors before passage")
        order["history"].append({"timestamp": datetime.now(timezone.utc).isoformat(), "from": source, "to": target,
                                 "reason": reason, "evidence": [{"path": evidence, "sha256": digest(evidence_path)}]})
        order["state"] = target
        validate("work-order", order)
        atomic_write(path, order)
    return order


def create_source_zip(version, output):
    if output.exists():
        raise ValueError(f"Destination already exists: {output}")
    commit = subprocess.check_output(["git", "rev-parse", "--verify", "--end-of-options", f"{version}^{{commit}}"], cwd=ROOT, text=True).strip()
    paths = subprocess.check_output(["git", "ls-tree", "-r", "-z", commit], cwd=ROOT).split(b"\0")
    with tempfile.NamedTemporaryFile(dir=output.parent, prefix=".export-", delete=False) as temporary:
        stage = Path(temporary.name)
    try:
        with zipfile.ZipFile(stage, "w", compression=zipfile.ZIP_DEFLATED) as archive:
            entries = {}
            for raw in paths:
                if not raw:
                    continue
                metadata, filename = raw.split(b"\t", 1)
                mode, kind, blob = metadata.decode().split()
                name = filename.decode()
                if kind != "blob" or mode not in {"100644", "100755"}:
                    raise ValueError(f"Export supports regular tracked files only: {name}")
                if name == "SHA256SUMS" or name == "SOURCE.json" or "\n" in name or "\r" in name or "\\" in name:
                    raise ValueError(f"Reserved or unsupported archive name: {name}")
                content = subprocess.check_output(["git", "cat-file", "blob", blob], cwd=ROOT)
                entries[name] = (content, mode)
            entries["SOURCE.json"] = (dump({"ref": version, "commit": commit}).encode(), "100644")
            manifest = "".join(f"{hashlib.sha256(data).hexdigest()}  {name}\n"
                               for name, (data, _) in sorted(entries.items()))
            entries["SHA256SUMS"] = (manifest.encode(), "100644")
            for name, (data, mode) in sorted(entries.items()):
                info = zipfile.ZipInfo(name)
                info.create_system = 3
                info.external_attr = int(mode, 8) << 16
                archive.writestr(info, data, compress_type=zipfile.ZIP_DEFLATED)
        verify_zip(stage)
        output.hardlink_to(stage)
    finally:
        stage.unlink(missing_ok=True)
    return {"source": version, "commit": commit, "zip": str(output), "sha256": digest(output)}


def verify_zip(path):
    with zipfile.ZipFile(path) as archive:
        infos = archive.infolist()
        names = [entry.filename for entry in infos]
        if len(infos) > 10000 or sum(entry.file_size for entry in infos) > 128 * 1024 * 1024:
            raise ValueError("Source archive exceeds the local verification size limit")
        if len(names) != len({name.casefold() for name in names}) or "SHA256SUMS" not in names:
            raise ValueError("Archive has duplicate names or lacks SHA256SUMS")
        for entry in infos:
            pure = PurePosixPath(entry.filename)
            mode = entry.external_attr >> 16
            if (pure.is_absolute() or ".." in pure.parts or str(pure) != entry.filename or "\\" in entry.filename
                or ":" in entry.filename or any(ord(c) < 32 for c in entry.filename)
                or mode & 0o170000 not in {0, 0o100000} or entry.is_dir()):
                raise ValueError(f"Unsupported archive entry: {entry.filename}")
        expected = {}
        for line in archive.read("SHA256SUMS").decode().splitlines():
            checksum, name = line.split("  ", 1)
            if name in expected:
                raise ValueError(f"Duplicate manifest entry: {name}")
            expected[name] = checksum
        if set(expected) != set(names) - {"SHA256SUMS"}:
            raise ValueError("Archive contents differ from SHA256SUMS")
        for name, checksum in expected.items():
            if hashlib.sha256(archive.read(name)).hexdigest() != checksum:
                raise ValueError(f"Archive checksum mismatch: {name}")
    return {"zip": str(path), "files_verified": len(expected), "sha256": digest(path)}


def record_event(path):
    event = validate("event", read_json(path))
    journal = ROOT / "12_BlackBox/events.jsonl"
    with journal.open("a+", encoding="utf-8") as output:
        fcntl.flock(output, fcntl.LOCK_EX)
        output.seek(0)
        last = None
        for line in output:
            last = parse_json(line)
        if last and datetime.fromisoformat(event["timestamp"]) < datetime.fromisoformat(last["timestamp"]):
            raise ValueError("Event timestamp precedes the latest journal entry")
        output.write(json.dumps(event, ensure_ascii=False, allow_nan=False) + "\n")
        output.flush()
    return {"recorded": event["operation"], "timestamp": event["timestamp"]}


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    commands = parser.add_subparsers(dest="command", required=True)
    validation = commands.add_parser("validate")
    validation.add_argument("contract", choices=SCHEMA_NAMES)
    validation.add_argument("file", type=Path)
    reference = commands.add_parser("intake")
    reference.add_argument("package", type=Path)
    reference.add_argument("--approval", type=Path)
    commands.add_parser("resume")
    event = commands.add_parser("record-event")
    event.add_argument("file", type=Path)
    move = commands.add_parser("transition")
    move.add_argument("file", type=Path)
    move.add_argument("target")
    move.add_argument("--reason", required=True)
    move.add_argument("--evidence", required=True, help="Repository-relative evidence path")
    export = commands.add_parser("export-source")
    export.add_argument("ref")
    export.add_argument("output", type=Path)
    archive = commands.add_parser("verify-zip")
    archive.add_argument("file", type=Path)
    args = parser.parse_args()
    try:
        if args.command == "validate":
            validate(args.contract, read_json(args.file))
            result = {"valid": True, "contract": args.contract, "file": str(args.file)}
        elif args.command == "intake":
            result = intake(args.package, args.approval)
        elif args.command == "resume":
            result = resume()
        elif args.command == "record-event":
            result = record_event(args.file)
        elif args.command == "transition":
            result = transition(args.file, args.target, args.reason, args.evidence)
        elif args.command == "export-source":
            result = create_source_zip(args.ref, args.output)
        else:
            result = verify_zip(args.file)
        print(dump(result), end="")
    except (OSError, ValueError, subprocess.SubprocessError, zipfile.BadZipFile) as error:
        parser.exit(1, f"lab: {error}\n")


if __name__ == "__main__":
    main()
