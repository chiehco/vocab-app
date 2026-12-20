import copy
import json
from pathlib import Path
import shutil
import tempfile
import unittest

import lv3_u03_extension as extension

ROOT = Path(__file__).resolve().parent.parent


class U03HistoricalExtensionTests(unittest.TestCase):
    def setUp(self):
        self.temp = tempfile.TemporaryDirectory(prefix='u03-extension-guard-')
        self.addCleanup(self.temp.cleanup)
        self.root = Path(self.temp.name)
        for path in [*extension.SOURCE_HASHES, extension.MANIFEST]:
            target = self.root / path
            target.parent.mkdir(parents=True, exist_ok=True)
            shutil.copyfile(ROOT / path, target)
        self.manifest = extension.authenticate(self.root)

    def test_restores_exact_5779_word_pack_without_source_writes(self):
        raw = (ROOT / extension.PACK).read_bytes()
        before = extension.before_pack(raw, self.manifest)
        self.assertEqual(extension.digest(before), self.manifest['beforeByteHash'])
        self.assertEqual(len(json.loads(before)['words']), 5779)
        self.assertEqual((ROOT / extension.PACK).read_bytes(), raw)

    def test_removes_only_registered_addition_from_historical_domain(self):
        domain = {extension.UNIT, extension.PACK, 'unregistered.json'}
        self.assertEqual(extension.historical_domain(self.root, domain), {extension.PACK, 'unregistered.json'})
        with self.assertRaisesRegex(ValueError, 'missing'):
            extension.historical_domain(self.root, {extension.PACK})

    def test_u03_links_restore_the_exact_recovered_lesson(self):
        path = self.root / extension.UNIT
        import lv4_published_fixture as fixture
        prior = fixture.project_layer(ROOT, extension.UNIT, path.read_bytes().replace(b'\r\n', b'\n'), *fixture.LV3_U03_CARDS)
        self.assertEqual(extension.digest(prior), 'e06717118fc0e3ebec0c7515554ab96968bdc11f2c9945411408190bcadd22ad')
        lesson = json.loads(prior)
        for word, word_id in [('notwithstanding', 'W006096'), ('eventually', 'W006099')]:
            row, = [r for r in lesson['learningItems'] if r['learningItemId'] == 'LI-LV3U03-' + word]
            self.assertEqual((row['lexemeRef'], row['officialWordId']), (word_id, word_id))
            row.update(lexemeRef=word, officialWordId=None)
        prior = (json.dumps(lesson, ensure_ascii=False, indent=2) + '\n').encode()
        self.assertEqual(extension.digest(prior), 'c7bbf7549fe0ee8377a87a6a6def39c8b0c6f64f96c46110de8865d8f906b3dc')
        path.write_bytes(prior)
        with self.assertRaisesRegex(ValueError, 'source drift'):
            extension.authenticate(self.root)

    def test_existing_card_links_restore_the_sealed_lv3_lessons(self):
        import lv4_published_fixture as fixture
        name, pin = fixture.LV3_EXISTING_CARDS
        proof = json.loads((ROOT / name).read_bytes())
        self.assertEqual(extension.digest(fixture.encoded(proof)), pin)
        self.assertEqual(set(proof['files']), {
            f"src/features/direct/curriculumLV3Unit{link['unit']}.json" for link in proof['links']
        })
        for path, spec in proof['files'].items():
            with self.subTest(path=path):
                current = (ROOT / path).read_bytes().replace(b'\r\n', b'\n')
                self.assertEqual(extension.digest(current), spec['afterHash'])
                prior = fixture.project(ROOT, path, current)
                self.assertEqual(extension.digest(prior), spec['beforeHash'])
                self.assertEqual(fixture.project(ROOT, path, prior), prior)
                with self.assertRaisesRegex(ValueError, 'complete file drift'):
                    fixture.project(ROOT, path, current + b' ')

    def test_rejects_changed_source_and_manifest(self):
        source = self.root / extension.SOURCE
        source.write_bytes(source.read_bytes() + b' ')
        with self.assertRaisesRegex(ValueError, 'source drift'):
            extension.historical_domain(self.root, {extension.UNIT})
        shutil.copyfile(ROOT / extension.SOURCE, source)
        manifest = self.root / extension.MANIFEST
        document = json.loads(manifest.read_text(encoding='utf-8'))
        document['beforeByteHash'] = '0' * 64
        manifest.write_text(json.dumps(document), encoding='utf-8')
        with self.assertRaisesRegex(ValueError, 'manifest drift'):
            extension.authenticate(self.root)

    def test_rejects_unknown_pack_and_direct_unsealed_manifest(self):
        raw = (ROOT / extension.PACK).read_bytes().replace(b'\r\n', b'\n')
        for changed in [raw + b' ', raw.replace(b'"words":', b'"unexpected":', 1)]:
            with self.assertRaisesRegex(ValueError, 'byte drift'):
                extension.before_pack(changed, self.manifest)
        changed = copy.deepcopy(self.manifest)
        changed['beforeByteHash'] = '0' * 64
        with self.assertRaisesRegex(ValueError, 'manifest drift'):
            extension.before_pack(raw, changed)


if __name__ == '__main__':
    unittest.main()
