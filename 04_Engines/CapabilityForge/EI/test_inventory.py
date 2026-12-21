import hashlib
import tempfile
import unittest
from pathlib import Path
import inventory

class InventoryTest(unittest.TestCase):
    def test_current_snapshot(self):
        rows = inventory.read(inventory.home/'animation-inventory.json')['operations']
        self.assertGreater(inventory.verify(rows), 0)

    def test_review_required(self):
        with tempfile.TemporaryDirectory() as tmp:
            base = Path(tmp)
            path = base/'proof'
            path.write_bytes(b'test')
            row = dict.fromkeys(['availability','access','observed','limits','cost'],'mock')
            row['evidence'] = {'proof':hashlib.sha256(path.read_bytes()).hexdigest()}
            rows = {'test':row}
            self.assertEqual(inventory.verify(rows,base),1)
            path.write_text('different')
            with self.assertRaisesRegex(ValueError,'drift'):
                inventory.verify(rows,base)
            path.unlink()
            with self.assertRaisesRegex(ValueError,'Missing'):
                inventory.verify(rows,base)
            del row['limits']
            with self.assertRaisesRegex(ValueError,'limits'):
                inventory.verify(rows,base)

if __name__=='__main__':
    unittest.main()
