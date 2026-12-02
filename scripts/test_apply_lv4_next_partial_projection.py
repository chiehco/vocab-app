"""Authenticate D148 additions before immutable historical fixture projection."""
import hashlib,json,unittest
from pathlib import Path
import lv4_published_fixture as fixture

ROOT=Path(__file__).resolve().parent.parent
MANIFEST='docs/lv4-releases-20261202/next-partial-approved.json'

class NextPartialProjectionTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.proof=json.loads((ROOT/MANIFEST).read_text(encoding='utf-8'))
        cls.pin=hashlib.sha256(fixture.encoded(cls.proof)).hexdigest()

    def test_all_ten_files_restore_exact_baseline_without_writes(self):
        for path,spec in self.proof['files'].items():
            with self.subTest(path=path):
                raw=(ROOT/path).read_bytes()
                restored=fixture.project_layer(ROOT,path,raw,MANIFEST,self.pin)
                self.assertEqual(hashlib.sha256(restored).hexdigest(),spec['beforeHash'])
                self.assertEqual((ROOT/path).read_bytes(),raw)

    def test_current_starter_projects_to_authenticated_old_checkpoint(self):
        raw=(ROOT/'public/data/v1/sa-pack.json').read_bytes()
        restored=fixture.project(ROOT,'public/data/v1/sa-pack.json',raw)
        self.assertEqual(hashlib.sha256(restored).hexdigest(),json.loads((ROOT/fixture.MANIFEST).read_text(encoding='utf-8'))['files']['public/data/v1/sa-pack.json']['beforeHash'])

    def test_unrelated_row_change_is_rejected(self):
        path='public/data/v1/words.json'
        rows=json.loads((ROOT/path).read_text(encoding='utf-8'));rows[0]['word']='unapproved drift'
        with self.assertRaisesRegex(ValueError,'complete file drift'):
            fixture.project_layer(ROOT,path,fixture.encoded(rows,2)+b'\n',MANIFEST,self.pin)
