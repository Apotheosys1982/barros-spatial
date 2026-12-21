"""Synthetic fixtures for file integrity and lifecycle decisions only."""
import json
from pathlib import Path
from tempfile import TemporaryDirectory
import unittest

from art_gate import validate


class Evidence(unittest.TestCase):
    def setUp(self):
        folder = TemporaryDirectory()
        self.addCleanup(folder.cleanup)
        self.root = Path(folder.name)
        self.manifest = self.root / "authority.json"
        template = Path(__file__).resolve().parents[1] / "01_Protocols/art-authority.example.json"
        self.data = json.loads(template.read_text())
        for gate in self.data["gates"]:
            gate["status"] = "pass"
        for obj in [self.data["reviews"], *self.data["gates"], {"image":"art/candidates.png"}]:
            for name in obj.values():
                path = self.root / name
                if not path.suffix:
                    continue
                path.parent.mkdir(exist_ok=True)
                if path.suffix == ".json":
                    path.write_text(json.dumps({"synthetic":name}))
                else:
                    path.write_bytes(b"\xff\xd8\xff" + name.encode())
        self.save()

    def save(self):
        self.manifest.write_text(json.dumps(self.data))

    def verify(self, stage, seal=True):
        return validate(self.manifest, stage, seal)

    def test_sequence(self):
        for stage in (1, 2, 3, 4, 5, 6):
            self.assertEqual(self.verify(stage), self.verify(stage, False))
        self.verify(2)  # Cannot truncate the lock.
        self.verify(6, False)

    def test_missing_files_or_seals(self):
        with self.assertRaises(ValueError):
            self.verify(1, False)
        with self.assertRaises(ValueError):
            self.verify(5)
        (self.root / "art/views.png").unlink()
        with self.assertRaises(OSError):
            self.verify(2)

    def test_unchanged_references(self):
        self.verify(2)
        (self.root / "art/spec.md").write_text("changed arm profile")
        with self.assertRaises(ValueError):
            self.verify(5)

    def test_invalid_candidates_and_reviews(self):
        for section in ["candidates","reviews"]:
            before = self.data[section].copy()
            self.data[section][list(before)[0]] = list(before.values())[1]
            self.save()
            with self.assertRaises(ValueError):
                self.verify(2)
            self.data[section] = before

    def test_no_self_approval(self):
        self.verify(2)
        self.data["gates"][4]["qaReviewer"] = "art-director"
        self.save()
        with self.assertRaises(ValueError):
            self.verify(5)

    def test_correction_and_recheck(self):
        self.verify(2)
        self.data["corrections"] = [dict(gate=3, failure="issue.md", action="fix.md", recheck="result.md")]
        self.save()
        for name in ("issue.md","fix.md","result.md"):
            with self.assertRaises(OSError):
                self.verify(5)
            (self.root / name).write_text(name)
        self.verify(5)
        self.data["corrections"] = []
        self.save()
        with self.assertRaises(ValueError):
            self.verify(5)

    def test_staging_requires_separate_approval(self):
        self.verify(2)
        with self.assertRaises(ValueError):
            self.verify(6)
        self.data["gates"][5]["status"] = "pending"
        self.save()
        self.verify(5)
        with self.assertRaises(ValueError):
            self.verify(6)

    def test_invalid_image_header(self):
        (self.root / "art/views.png").write_text("placeholder")
        with self.assertRaises(ValueError):
            self.verify(2)

    def test_path_escape(self):
        self.data["gates"][0]["brief"] = str(self.root / "art/brief.md")
        self.save()
        with self.assertRaises(ValueError):
            self.verify(1)


if __name__ == "__main__":
    unittest.main()
