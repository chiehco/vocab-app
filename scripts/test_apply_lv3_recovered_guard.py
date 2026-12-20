"""Later card links must not hide unrelated edits to the audited U18 file."""
import hashlib
import json
import unittest

import integrate_recovered_units as recovered


class RecoveredUnitGuardTests(unittest.TestCase):
    def test_u18_restores_registered_links_and_rejects_unlisted_edits(self):
        path = "src/features/direct/curriculumLV3Unit18.json"
        raw = (recovered.ROOT / path).read_bytes().replace(b"\r\n", b"\n")
        expected = recovered.recovered_audit_guards()[path]["afterByteHash"]
        self.assertNotEqual(hashlib.sha256(raw).hexdigest(), expected)
        self.assertEqual(recovered.audited_file_hash(path, raw), expected)
        self.assertEqual(recovered.audited_file_hash(path, raw.replace(b"\n", b"\r\n")), expected)

        edited = json.loads(raw)
        edited["learningItems"][0]["displayWord"] += "!"
        with self.assertRaisesRegex(ValueError, "complete file drift"):
            recovered.audited_file_hash(path, recovered.encoded(edited).encode("utf-8"))
