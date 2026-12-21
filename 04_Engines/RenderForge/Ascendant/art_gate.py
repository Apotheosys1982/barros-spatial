"""Evidence gate for BARROS hero assets. Does not authenticate reviewers."""
import argparse
import hashlib
import json
import os
from pathlib import Path
import tempfile

FIELDS = [
    ("brief", "refinement", "decision"),
    ("front", "side", "threeQuarter", "closeup", "construction", "specification"),
    ("model", "meshCheck", "comparison"),
    ("texture", "channels", "detailRender", "assessment"),
    ("hero", "alternate", "comparison", "qa"),
    ("playable", "room", "performance", "assessment", "operatorApproval"),
]
IMAGES = {"refinement", "front", "side", "threeQuarter", "closeup", "construction",
          "detailRender", "texture", "hero", "alternate", "room", "candidate"}


def check(ok, message):
    if not ok:
        raise ValueError(message)


def unique(pairs):
    result = {}
    for k, v in pairs:
        check(k not in result, f"Duplicate key {k}")
        result[k] = v
    return result


def load(path):
    return json.loads(path.read_text(), object_pairs_hook=unique)


def digest(data):
    return hashlib.sha256(data).hexdigest()


def validate(path, through, seal=False):
    path = Path(path).resolve(strict=True)
    doc = load(path)
    check(type(through) is int and 1 <= through <= 6, "Invalid stage")
    check(doc["schema"] == 1 and isinstance(doc["asset"], str) and doc["asset"].strip(),
          "Need schema 1 and revisioned asset ID")
    check(isinstance(doc["gates"], list) and len(doc["gates"]) == 6, "Six gates required")
    lock = path.with_suffix(".lock.json")
    check(lock != path, "Cannot replace source manifest")
    old = load(lock) if lock.exists() else []
    check(isinstance(old, list) and len(old) <= 6, "Invalid lock")
    check(seal or len(old) >= through, f"Unsealed gate {len(old)+1}")
    check(through <= 2 or len(old) >= 2, "Lock the reference package before modeling")
    check(through <= 5 or len(old) >= 5, "Lock standalone review before staging")
    corrections = doc.get("corrections", [])
    check(isinstance(corrections, list), "Invalid correction history")
    for issue in corrections:
        check(type(issue["gate"]) is int and 1 <= issue["gate"] <= 6,
              "Correction must name a gate")

    def file(field, name):
        check(isinstance(name, str) and name.strip() and not Path(name).is_absolute(),
              f"Local relative path required for {field}")
        target = (path.parent / name).resolve(strict=True)
        check(path.parent in target.parents and target.is_file() and target not in [lock, path],
              f"Invalid evidence path {name}")
        data = target.read_bytes()
        check(data.strip(), f"Empty evidence {name}")
        if field in IMAGES:
            check(data.startswith((b"\x89PNG\r\n\x1a\n", b"\xff\xd8\xff"))
                  or data[0:4] == b"RIFF" and data[8:12] == b"WEBP",
                  f"Expected PNG, JPEG or WebP for {field}")
        if target.suffix.lower() == ".json":
            check(load(target), f"No evidence in {name}")
        return digest(data)

    # Hash exact decision metadata and each named file. Include the previous
    # gate digest to preserve chronology when packaging a single revision.
    records = []
    for i in range(1, through + 1):
        gate = doc["gates"][i - 1]
        check(gate["status"] == "pass", f"Gate {i} is {gate['status']}")
        entry = {"gate": i, "asset": doc["asset"], "decision": gate,
                 "files": {k:file(k, gate[k]) for k in FIELDS[i - 1]},
                 "parent": records[-1]["sha256"] if records else None}
        hashes = entry["files"]
        if i == 1:
            choices = doc["candidates"]
            check(isinstance(choices, dict) and len(choices) >= 3 and doc["selected"] in choices,
                  "Select from three or more original candidates")
            seen = set()
            for key, pair in choices.items():
                check(isinstance(pair, list) and len(pair) == 2 and
                      isinstance(pair[1], str) and pair[1].strip(), f"Candidate {key} needs a region")
                image = file("candidate", pair[0])
                seen.add((image, pair[1].strip().casefold()))
                hashes["candidate/" + key] = image
                check(image != hashes["refinement"], "Refine the selected candidate")
            check(len(seen) == len(choices), "Duplicate candidate image and region")
            reviews = doc["reviews"]
            check(isinstance(reviews, dict) and len(reviews) >= 2, "Need independent reviews")
            reviewers = {k.strip().casefold() for k in reviews}
            check("" not in reviewers and len(reviewers) == len(reviews), "Duplicate reviewer")
            texts = {k:file("review", v) for k,v in reviews.items()}
            check(len(set(texts.values())) == len(reviews), "Identical reviews")
            entry.update(candidates=choices, selected=doc["selected"], reviews=reviews, reviewHashes=texts)
        if i == 5:
            qa = gate["qaReviewer"].strip().casefold()
            check(qa and qa not in reviewers and hashes["qa"] not in texts.values(),
                  "Standalone QA must be independent of concept review")
            check(hashes["hero"] != hashes["alternate"], "Duplicate camera view")
        if i == 6:
            check(hashes["operatorApproval"] != hashes["assessment"],
                  "Keep operator approval separate from technical review")
        entry["corrections"] = [
            {"record": x, "files": {k:file(k,x[k]) for k in ("failure","action","recheck")}}
            for x in corrections if x["gate"] == i
        ]
        entry["sha256"] = digest(json.dumps(entry, sort_keys=True).encode())
        records.append(entry)
        if len(old) >= i:
            check(old[i-1] == entry, f"Gate {i} changed. Fork a revision and repeat downstream review")
    if seal and len(records) > len(old):
        with tempfile.NamedTemporaryFile(mode="w", dir=path.parent, delete=False) as output:
            json.dump(records, output, indent=2)
        os.replace(output.name, lock)
    return {"asset":doc["asset"], "verifiedThrough":through, "sha256":records[-1]["sha256"],
            "scope":"Local evidence integrity only. No release or artistic authority conferred."}


if __name__ == "__main__":
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument("manifest", type=Path)
    p.add_argument("--through", type=int, choices=range(1,7), required=True)
    p.add_argument("--seal", action="store_true", help="Append reviewed stages to lock")
    args = p.parse_args()
    try:
        print(json.dumps(validate(args.manifest, args.through, args.seal), indent=2))
    except (ValueError, KeyError, TypeError, AttributeError, OSError) as error:
        p.exit(1, f"Art evidence rejected: {error}\n")
