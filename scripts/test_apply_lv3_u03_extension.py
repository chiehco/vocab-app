import copy
import json
from pathlib import Path
import shutil
import tempfile
import unittest
from unittest.mock import patch

import build_liveabc_runtime as liveabc_build
import lv3_u03_extension as extension
import verify_liveabc_runtime as liveabc_verify

ROOT = Path(__file__).resolve().parent.parent


class LiveABCRuntimeScopeTests(unittest.TestCase):
    def test_liveabc_seven_unit_build_preserves_a_newer_runtime_arriving_mid_build(self):
        original = liveabc_build.DEST.read_bytes()
        seven = json.loads(original)[:7]
        with tempfile.TemporaryDirectory() as folder:
            root = Path(folder)
            dest = root / 'runtime.json'
            for unit in seven:
                template = {**unit, 'title': unit['name'], 'pdfSubstitutionUsed': False,
                            'textAcceptanceSource': 'original_local_photographs_only'}
                pack = {'template': template, 'learningItems': unit['items'], 'questions': []}
                (root / f"LiveABCBasicUnit{unit['unit']:02}.json").write_text(
                    json.dumps(pack), encoding='utf-8')
            with patch.object(liveabc_build, 'ROOT', root), patch.object(liveabc_build, 'DEST', dest), \
                    patch.object(liveabc_build, 'SOURCE', root):
                self.assertEqual(liveabc_build.build()['items'], 106)
                self.assertEqual(json.loads(dest.read_bytes()), seven)
                self.assertEqual(liveabc_build.build()['units'], 7)
                validate = liveabc_build.require_seven_units

                def replace_after_check(units):
                    validate(units)
                    dest.write_bytes(original)

                with patch.object(liveabc_build, 'require_seven_units', replace_after_check):
                    with self.assertRaisesRegex(ValueError, 'changed during build'):
                        liveabc_build.build()
                self.assertEqual(dest.read_bytes(), original)

    def test_liveabc_legacy_commands_refuse_to_replace_or_validate_later_units(self):
        raw = liveabc_build.DEST.read_bytes()
        units = json.loads(raw)
        self.assertEqual(len(units), 10)
        with tempfile.TemporaryDirectory() as folder:
            dest = Path(folder) / 'runtime.json'
            missing = Path(folder) / 'no-private-sources'
            for data in (raw, json.dumps(units[:8]).encode(), json.dumps(units[1:8]).encode()):
                dest.write_bytes(data)
                for module, run in ((liveabc_build, liveabc_build.build),
                                    (liveabc_verify, liveabc_verify.verify)):
                    with self.subTest(command=run.__name__, size=len(data)), \
                            patch.object(module, 'DEST', dest), patch.object(module, 'SOURCE', missing):
                        with self.assertRaisesRegex(ValueError, 'U01-U07'):
                            run()
                        self.assertEqual(dest.read_bytes(), data)

    def test_liveabc_legacy_scope_accepts_the_checkpoint_and_rejects_unknown_layouts(self):
        seven = json.loads(liveabc_build.DEST.read_bytes())[:7]
        liveabc_build.require_seven_units(seven)
        for changed in (None, {}, [], seven[::-1], [None] + seven[1:],
                        [{'unit': True}] + seven[1:], seven[:6] + seven[:1]):
            with self.assertRaisesRegex(ValueError, 'U01-U07'):
                liveabc_build.require_seven_units(changed)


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

    def test_liveabc_checkpoint_has_seven_units_without_changing_the_ten_unit_source(self):
        path = 'src/features/direct/liveabcBasic.json'
        raw = (ROOT / path).read_bytes()
        units = json.loads(raw)
        self.assertEqual([u['unit'] for u in units], list(range(1, 11)))
        anchor = json.loads((ROOT / 'docs/lv3-audit-20261107/U01-checkpoint.json').read_bytes())
        with extension.historical_view(ROOT, {extension.UNIT, path}) as view:
            projected = (view / path).read_bytes()
            self.assertEqual(extension.digest(projected.replace(b'\r\n', b'\n')), anchor['inputs'][path])
            self.assertEqual(json.loads(projected), units[:7])
        self.assertEqual((ROOT / path).read_bytes(), raw)

    def test_liveabc_accepts_only_the_sealed_and_current_snapshots_with_lf_or_crlf(self):
        current = (ROOT / extension.LIVEABC).read_bytes().replace(b'\r\n', b'\n')
        sealed = extension.before_liveabc_u08(current)
        for snapshot in (current, sealed):
            for newline in (b'\n', b'\r\n'):
                with self.subTest(size=len(snapshot), newline=newline):
                    self.assertEqual(extension.before_liveabc_u08(snapshot.replace(b'\n', newline)), sealed)

    def test_liveabc_rejects_edits_in_retained_and_removed_units_and_unknown_layouts(self):
        units = json.loads((ROOT / extension.LIVEABC).read_bytes())

        def reject(data):
            raw = json.dumps(data, ensure_ascii=False, indent=2).encode('utf-8') + b'\n'
            with self.assertRaisesRegex(ValueError, 'LiveABC input drift'):
                extension.before_liveabc_u08(raw)

        for index in range(len(units)):
            with self.subTest(unit=index + 1):
                changed = copy.deepcopy(units)
                changed[index]['items'][0]['displayWord'] += 'X'
                reject(changed)
        reject(units[:-1])
        reject(units + [units[-1]])
        reject(units[:7] + units[7:][::-1])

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
