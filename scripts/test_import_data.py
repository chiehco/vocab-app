import tempfile
import unittest
from pathlib import Path

from openpyxl import Workbook

from import_data import content_hash, parse_media, parse_words, parse_examples, parse_senses


class SenseRequiredFieldsTest(unittest.TestCase):
    def setUp(self):
        book = Workbook()
        self.addCleanup(book.close)
        self.sheet = book.active
        self.sheet.append(["sense_id", "word_id", "word", "sense_pos", "meaning_zh"])

    def test_reports_each_incomplete_row_and_all_missing_fields_without_cell_text(self):
        self.sheet.append(["W000001-1", "W000001", "private example", "  ", "甲"])
        self.sheet.append([None])
        self.sheet.append(["W000002-1", "W000002", "two", "n.", "乙"])
        self.sheet.append(["W000003-1", None, None, "v.", " "])
        self.sheet.append(["義項唯一鍵（填表說明）"])
        with self.assertRaises(SystemExit) as error:
            parse_senses(self.sheet)
        messages = str(error.exception).splitlines()
        self.assertEqual(len(messages), 2)
        self.assertRegex(messages[0], r"第 2 列.*W000001-1.*sense_pos")
        self.assertRegex(messages[1], r"第 5 列.*W000003-1.*word_id.*word.*meaning_zh")
        self.assertNotIn("private example", str(error.exception))

    def test_incomplete_row_still_reserves_its_id(self):
        self.sheet.append(["W000001-1", "W000001", "one", None, "甲"])
        self.sheet.append(["W000001-1", "W000001", "one", "n.", "甲"])
        with self.assertRaisesRegex(SystemExit, "sense_id 重複"):
            parse_senses(self.sheet)

    def test_complete_senses_keep_order_and_default_draft_status(self):
        self.sheet.append(["W000001-10", "W000001", "one", "n.", "甲"])
        self.sheet.append(["W000001-2", "W000001", "one", "adj.", "乙"])
        self.sheet.append(["義項唯一鍵（填表說明）"])
        result = parse_senses(self.sheet)
        self.assertEqual([(r["senseOrder"], r["sensePos"], r["status"]) for r in result],
                         [(2, "adj.", "draft"), (10, "n.", "draft")])


class ContentHashTest(unittest.TestCase):
    def test_line_endings_do_not_change_content_hash(self):
        with tempfile.TemporaryDirectory() as directory:
            root=Path(directory)
            names=["words", "senses", "examples", "relations", "morphemes", "notes", "exam_priority", "hooks", "media"]
            for name in names:(root/f"{name}.json").write_bytes(b"[]\n")
            before=content_hash(root)
            for name in names:(root/f"{name}.json").write_bytes(b"[]\r\n")
            self.assertEqual(before,content_hash(root))

    def test_caption_only_change_invalidates_content(self):
        with tempfile.TemporaryDirectory() as directory:
            root = Path(directory)
            for name in ["words", "senses", "examples", "relations", "morphemes", "notes", "exam_priority", "hooks", "media"]:
                (root / f"{name}.json").write_text("[]", encoding="utf-8")
            before = content_hash(root)
            (root / "media.json").write_text('[{"captionZh":"更新說明"}]', encoding="utf-8")
            self.assertNotEqual(before, content_hash(root))
            self.assertEqual(content_hash(root), content_hash(root))


class MediaWorksheet:
    title = "input_media_prompts_圖卡"

    def __init__(self, rows):
        self.rows = [["asset_id"], ["可空；程式自動產生"], *rows]

    def iter_rows(self, **_kwargs):
        return iter(self.rows)


class MediaIdentityTest(unittest.TestCase):
    def test_rejects_same_id_for_different_scenes(self):
        rows = [
            ["same", "word", "big", "大的", "image", "scenario", "pumpkin", "大南瓜", "approved"],
            ["same", "word", "big", "大的", "image", "scenario", "blue ball", "大藍球", "approved"],
        ]
        with self.assertRaisesRegex(SystemExit, "圖卡 asset_id 重複：same"):
            parse_media(MediaWorksheet(rows))

    def test_allows_distinct_scenes_and_keeps_draft_status(self):
        rows = [
            ["old", "word", "big", "大的", "image", "scenario", "pumpkin", "大南瓜", "approved"],
            ["new", "word", "big", "大的", "image", "scenario", "blue ball", "大藍球", "needs_check"],
        ]
        result = {row["assetId"]: row for row in parse_media(MediaWorksheet(rows))}
        self.assertEqual(result["old"]["status"], "approved")
        self.assertEqual(result["new"]["status"], "needs_check")

class OptionalMeaningFieldsTest(unittest.TestCase):
    def test_verified_forms_round_trip_without_deriving_from_answers(self):
        sheet=MediaWorksheet([])
        sheet.rows=[['word_id','word','level','pos']+['']*12+['verb_base','verb_past','verb_past_participle','verb_forms_source','verb_forms_status'],['填表說明'],
          ['W999001','zzverb','LV1','v.']+[None]*12+['zzverb','zzpast','zzparticiple','synthetic:checked','approved']]
        self.assertEqual(parse_words(sheet)[0]['verbForms']['pastParticiple'],'zzparticiple')
        sheet.rows[-1][-3]=None
        with self.assertRaisesRegex(SystemExit,'動詞三態缺欄位'):
            parse_words(sheet)

    def test_example_sense_link_uses_named_column_after_existing_guidance(self):
        sheet=MediaWorksheet([])
        sheet.rows=[['example_id','word','sense_pos','meaning_hint','example_type','sentence_en','sentence_zh','blank_sentence','answer','difficulty','status','填表說明','sense_id'],['填表說明'],
          ['E-SYNTHETIC','zzword','n.','測試','basic','Synthetic sentence.',None,None,None,'LV1','reviewed',None,'W999001-2']]
        self.assertEqual(parse_examples(sheet)[0]['senseId'],'W999001-2')


if __name__ == "__main__":
    unittest.main()
