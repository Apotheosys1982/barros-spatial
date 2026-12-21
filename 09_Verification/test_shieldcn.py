"""Exercise presentation checks against disposable copies, with no network access."""
from pathlib import Path
from tempfile import TemporaryDirectory
import shutil
import unittest
from shieldcn import verify

class PresentationChecks(unittest.TestCase):
    def setUp(self):
        tmp=TemporaryDirectory()
        self.addCleanup(tmp.cleanup)
        self.project=Path(tmp.name)
        root=Path(__file__).resolve().parents[1]
        shutil.copytree(root/'docs/badges',self.project/'docs/badges')
        for name in ['README.md','QUICKSTART.md','ARCHITECTURE.md','13_Archive/README.md']:
            target=self.project/name
            target.parent.mkdir(exist_ok=True,parents=True)
            shutil.copyfile(root/name,target)

    def test_valid(self):
        self.assertIn('3 actions',verify(self.project))

    def test_unlinked(self):
        p=self.project/'README.md'
        p.write_text(p.read_text().replace('href="QUICKSTART.md"',''))
        with self.assertRaisesRegex(ValueError,'Unlinked'):verify(self.project)

    def test_broken_link(self):
        (self.project/'QUICKSTART.md').unlink()
        with self.assertRaises(FileNotFoundError):verify(self.project)

    def test_wrong_service(self):
        p=self.project/'docs/badges/sources.txt'
        p.write_text(p.read_text().replace('shieldcn.dev','example.com'))
        with self.assertRaisesRegex(ValueError,'ShieldCN source'):verify(self.project)

    def test_missing_svg(self):
        (self.project/'docs/badges/architecture.svg').unlink()
        with self.assertRaises(FileNotFoundError):verify(self.project)

    def test_active_svg(self):
        p=self.project/'docs/badges/vault.svg'
        p.write_text(p.read_text().replace('<svg ', '<svg onload="run()" ',1))
        with self.assertRaisesRegex(ValueError,'Active SVG'):verify(self.project)

if __name__=='__main__':unittest.main()
