"""Authenticate D148 additions before immutable historical fixture projection."""
import hashlib,json,unittest
from pathlib import Path
import lv4_published_fixture as fixture

ROOT=Path(__file__).resolve().parent.parent
MANIFEST='docs/lv4-releases-20261202/next-partial-approved.json'
SUCCESSOR='docs/lv4-releases-20261203/december-tail-approved.json'
CURRENT_SUCCESSOR='docs/lv4-releases-20261203/december-mapping-approved.json'
CURRENT_SUCCESSOR_PIN='ed6465294d4190e9426c1867ba7ce014001fa1dec09cc2086664be79623cb3d7'

def before_december_mapping(path,raw):
    raw=fixture.project_layer(ROOT,path,raw,*fixture.LV3_U03_CARDS)
    raw=fixture.project_layer(ROOT,path,raw,*fixture.SUPPLEMENTS_U19)
    raw=fixture.project_layer(ROOT,path,raw,*fixture.ENDLESS_U09)
    raw=fixture.project_layer(ROOT,path,raw,*fixture.NOTWITHSTANDING_U05)
    for layer in fixture.SHARED_ADJECTIVES.values():
        raw=fixture.project_layer(ROOT,path,raw,*layer)
    raw=fixture.project_layer(ROOT,path,raw,*fixture.REUSE_U23)
    raw=fixture.project_layer(ROOT,path,raw,*fixture.REUSE_U22)
    raw=fixture.project_layer(ROOT,path,raw,*fixture.REUSE_U21)
    raw=fixture.project_layer(ROOT,path,raw,*fixture.REUSE_U16)
    raw=fixture.project_layer(ROOT,path,raw,*fixture.ALIASES_U14)
    raw=fixture.project_layer(ROOT,path,raw,*fixture.BRITISH_U13)
    raw=fixture.project_layer(ROOT,path,raw,*fixture.PLURAL_U12)
    raw=fixture.project_layer(ROOT,path,raw,*fixture.PLURAL_U05)
    for layer,_ in fixture.RELATED_CARDS:
        raw=fixture.project_layer(ROOT,path,raw,*layer)
    for layer,_ in fixture.RELATED_LINKS:
        raw=fixture.project_layer(ROOT,path,raw,*layer)
    for name,pin in (fixture.HEADWORDS_U16,fixture.HEADWORDS_U15,fixture.HEADWORDS_U14,fixture.HEADWORDS_U13,fixture.HEADWORDS_U12,fixture.HEADWORDS_U11,fixture.HEADWORDS_U10,fixture.HEADWORDS_U09,fixture.ISOLATED_U08,fixture.HEADWORDS_U05,fixture.HEADWORDS_U04,fixture.EMBARRASSING_U03,fixture.NYLON_U24,fixture.HEADWORDS_U23,fixture.DISGUSTING_U22,fixture.PAGE228_U21,fixture.AVENGE_U23,fixture.WITCH_MEANING,fixture.SHARED_U21,(CURRENT_SUCCESSOR,CURRENT_SUCCESSOR_PIN)):
        raw=fixture.project_layer(ROOT,path,raw,name,pin)
    return raw

class NextPartialProjectionTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.proof=json.loads((ROOT/MANIFEST).read_text(encoding='utf-8'))
        cls.pin=hashlib.sha256(fixture.encoded(cls.proof)).hexdigest()
        cls.successor=json.loads((ROOT/SUCCESSOR).read_text(encoding='utf-8'))
        cls.successor_pin=hashlib.sha256(fixture.encoded(cls.successor)).hexdigest()

    def test_plural_link_preserves_the_registered_u05_card_checkpoint(self):
        path='src/features/direct/curriculumLV4Unit5.json'
        name,pin=fixture.PLURAL_U05
        proof=json.loads((ROOT/name).read_bytes())
        self.assertEqual(list(proof['files']),[path])
        current=(ROOT/path).read_bytes().replace(b'\r\n',b'\n')
        current=fixture.project_layer(ROOT,path,current,*fixture.NOTWITHSTANDING_U05)
        current=fixture.project_layer(ROOT,path,current,*fixture.SHARED_ADJECTIVES[5])
        self.assertEqual(hashlib.sha256(current).hexdigest(),proof['files'][path]['afterHash'])
        prior=fixture.project_layer(ROOT,path,current,name,pin)
        previous=json.loads((ROOT/fixture.CARDS_U05[0]).read_bytes())
        self.assertEqual(hashlib.sha256(prior).hexdigest(),previous['files'][path]['afterHash'])
        self.assertEqual(fixture.project_layer(ROOT,path,prior,name,pin),prior)
        with self.assertRaisesRegex(ValueError,'complete file drift'):
            fixture.project_layer(ROOT,path,current+b' ',name,pin)

    def test_aliases_restore_the_u14_card_checkpoint_without_moving_ids(self):
        path='src/features/direct/curriculumLV4Unit14.json'
        name,pin=fixture.ALIASES_U14
        proof=json.loads((ROOT/name).read_bytes())
        self.assertEqual(list(proof['files']),[path])
        current=(ROOT/path).read_bytes().replace(b'\r\n',b'\n')
        self.assertEqual(hashlib.sha256(current).hexdigest(),proof['files'][path]['afterHash'])
        prior=fixture.project_layer(ROOT,path,current,name,pin)
        previous=json.loads((ROOT/fixture.CARDS_U14[0]).read_bytes())
        self.assertEqual(hashlib.sha256(prior).hexdigest(),previous['files'][path]['afterHash'])
        self.assertEqual(proof['practiceProjection']['beforeWordIds'],previous['practiceProjection']['afterWordIds'])
        self.assertEqual(proof['practiceProjection']['afterWordIds'],previous['practiceProjection']['afterWordIds'])
        self.assertEqual(fixture.project_layer(ROOT,path,prior,name,pin),prior)
        with self.assertRaisesRegex(ValueError,'complete file drift'):
            fixture.project_layer(ROOT,path,current+b' ',name,pin)

    def test_british_spellings_restore_the_u13_card_checkpoint_without_moving_ids(self):
        path='src/features/direct/curriculumLV4Unit13.json'
        name,pin=fixture.BRITISH_U13
        proof=json.loads((ROOT/name).read_bytes())
        self.assertEqual(list(proof['files']),[path])
        current=(ROOT/path).read_bytes().replace(b'\r\n',b'\n')
        current=fixture.project_layer(ROOT,path,current,*fixture.SHARED_ADJECTIVES[13])
        self.assertEqual(hashlib.sha256(current).hexdigest(),proof['files'][path]['afterHash'])
        prior=fixture.project_layer(ROOT,path,current,name,pin)
        previous=json.loads((ROOT/fixture.CARDS_U13[0]).read_bytes())
        self.assertEqual(hashlib.sha256(prior).hexdigest(),previous['files'][path]['afterHash'])
        self.assertEqual(proof['practiceProjection']['beforeWordIds'],previous['practiceProjection']['afterWordIds'])
        self.assertEqual(proof['practiceProjection']['afterWordIds'],previous['practiceProjection']['afterWordIds'])
        self.assertEqual(fixture.project_layer(ROOT,path,prior,name,pin),prior)
        with self.assertRaisesRegex(ValueError,'complete file drift'):
            fixture.project_layer(ROOT,path,current+b' ',name,pin)

    def test_plural_link_preserves_the_registered_u12_card_checkpoint(self):
        path='src/features/direct/curriculumLV4Unit12.json'
        name,pin=fixture.PLURAL_U12
        proof=json.loads((ROOT/name).read_bytes())
        self.assertEqual(list(proof['files']),[path])
        current=(ROOT/path).read_bytes().replace(b'\r\n',b'\n')
        current=fixture.project_layer(ROOT,path,current,*fixture.SHARED_ADJECTIVES[12])
        self.assertEqual(hashlib.sha256(current).hexdigest(),proof['files'][path]['afterHash'])
        prior=fixture.project_layer(ROOT,path,current,name,pin)
        previous=json.loads((ROOT/fixture.CARDS_U12[0]).read_bytes())
        self.assertEqual(hashlib.sha256(prior).hexdigest(),previous['files'][path]['afterHash'])
        self.assertEqual(fixture.project_layer(ROOT,path,prior,name,pin),prior)
        with self.assertRaisesRegex(ValueError,'complete file drift'):
            fixture.project_layer(ROOT,path,current+b' ',name,pin)

    def test_reuse_restores_the_registered_u16_card_checkpoint(self):
        path='src/features/direct/curriculumLV4Unit16.json'
        name,pin=fixture.REUSE_U16
        proof=json.loads((ROOT/name).read_bytes())
        self.assertEqual(list(proof['files']),[path])
        current=(ROOT/path).read_bytes().replace(b'\r\n',b'\n')
        self.assertEqual(hashlib.sha256(current).hexdigest(),proof['files'][path]['afterHash'])
        prior=fixture.project_layer(ROOT,path,current,name,pin)
        previous=json.loads((ROOT/fixture.CARDS_U16[0]).read_bytes())
        self.assertEqual(hashlib.sha256(prior).hexdigest(),previous['files'][path]['afterHash'])
        self.assertEqual(fixture.project_layer(ROOT,path,prior,name,pin),prior)
        with self.assertRaisesRegex(ValueError,'complete file drift'):
            fixture.project_layer(ROOT,path,current+b' ',name,pin)

    def test_reuse_restores_the_registered_u21_card_checkpoint(self):
        path='src/features/direct/curriculumLV4Unit21.json'
        name,pin=fixture.REUSE_U21
        proof=json.loads((ROOT/name).read_bytes())
        self.assertEqual(list(proof['files']),[path])
        current=(ROOT/path).read_bytes().replace(b'\r\n',b'\n')
        self.assertEqual(hashlib.sha256(current).hexdigest(),proof['files'][path]['afterHash'])
        prior=fixture.project_layer(ROOT,path,current,name,pin)
        previous=json.loads((ROOT/fixture.CARDS_U21[0]).read_bytes())
        self.assertEqual(hashlib.sha256(prior).hexdigest(),previous['files'][path]['afterHash'])
        self.assertEqual(fixture.project_layer(ROOT,path,prior,name,pin),prior)
        with self.assertRaisesRegex(ValueError,'complete file drift'):
            fixture.project_layer(ROOT,path,current+b' ',name,pin)

    def test_reuse_restores_the_registered_u22_card_checkpoint(self):
        path='src/features/direct/curriculumLV4Unit22.json'
        name,pin=fixture.REUSE_U22
        proof=json.loads((ROOT/name).read_bytes())
        self.assertEqual(list(proof['files']),[path])
        current=(ROOT/path).read_bytes().replace(b'\r\n',b'\n')
        self.assertEqual(hashlib.sha256(current).hexdigest(),proof['files'][path]['afterHash'])
        prior=fixture.project_layer(ROOT,path,current,name,pin)
        previous=json.loads((ROOT/fixture.CARDS_U22[0]).read_bytes())
        self.assertEqual(hashlib.sha256(prior).hexdigest(),previous['files'][path]['afterHash'])
        self.assertEqual(fixture.project_layer(ROOT,path,prior,name,pin),prior)
        with self.assertRaisesRegex(ValueError,'complete file drift'):
            fixture.project_layer(ROOT,path,current+b' ',name,pin)

    def test_u19_supplemental_cards_restore_five_files(self):
        self.check_increment(fixture.SUPPLEMENTS_U19,19,[fixture.LV3_U03_CARDS])

    def test_u05_notwithstanding_restores_five_files(self):
        self.check_increment(fixture.NOTWITHSTANDING_U05,5,[fixture.LV3_U03_CARDS,fixture.SUPPLEMENTS_U19])

    def test_u23_sock_restores_the_lesson_and_starter_only(self):
        name,pin=fixture.REUSE_U23
        proof=json.loads((ROOT/name).read_bytes())
        previous={'src/features/direct/curriculumLV4Unit23.json':fixture.CARDS_U23,
                  'public/data/v1/sa-pack.json':fixture.CARDS_U24}
        self.assertEqual(set(proof['files']),set(previous))
        for path,layer in previous.items():
            with self.subTest(path=path):
                current=(ROOT/path).read_bytes().replace(b'\r\n',b'\n')
                current=fixture.project_layer(ROOT,path,current,*fixture.LV3_U03_CARDS)
                current=fixture.project_layer(ROOT,path,current,*fixture.SUPPLEMENTS_U19)
                current=fixture.project_layer(ROOT,path,current,*fixture.NOTWITHSTANDING_U05)
                self.assertEqual(hashlib.sha256(current).hexdigest(),proof['files'][path]['afterHash'])
                prior=fixture.project_layer(ROOT,path,current,name,pin)
                expected=json.loads((ROOT/layer[0]).read_bytes())['files'][path]['afterHash']
                self.assertEqual(hashlib.sha256(prior).hexdigest(),expected)
                self.assertEqual(fixture.project_layer(ROOT,path,prior,name,pin),prior)
                with self.assertRaisesRegex(ValueError,'complete file drift'):
                    fixture.project_layer(ROOT,path,current+b' ',name,pin)

    def test_shared_adjectives_restore_prior_lesson_and_group(self):
        previous={5:fixture.PLURAL_U05,12:fixture.PLURAL_U12,13:fixture.BRITISH_U13}
        self.assertEqual(set(fixture.SHARED_ADJECTIVES),set(previous))
        for unit,(name,pin) in fixture.SHARED_ADJECTIVES.items():
            with self.subTest(unit=unit):
                path=f'src/features/direct/curriculumLV4Unit{unit}.json'
                current=(ROOT/path).read_bytes().replace(b'\r\n',b'\n')
                current=fixture.project_layer(ROOT,path,current,*fixture.LV3_U03_CARDS)
                current=fixture.project_layer(ROOT,path,current,*fixture.SUPPLEMENTS_U19)
                current=fixture.project_layer(ROOT,path,current,*fixture.NOTWITHSTANDING_U05)
                proof=json.loads((ROOT/name).read_bytes())
                self.assertEqual(list(proof['files']),[path])
                self.assertEqual(hashlib.sha256(current).hexdigest(),proof['files'][path]['afterHash'])
                prior=fixture.project_layer(ROOT,path,current,name,pin)
                predecessor=json.loads((ROOT/previous[unit][0]).read_bytes())
                self.assertEqual(hashlib.sha256(prior).hexdigest(),predecessor['files'][path]['afterHash'])
                self.assertEqual(proof['practiceProjection']['beforeWordIds'],predecessor['practiceProjection']['afterWordIds'])
                self.assertEqual(fixture.project_layer(ROOT,path,prior,name,pin),prior)
                with self.assertRaisesRegex(ValueError,'complete file drift'):
                    fixture.project_layer(ROOT,path,current+b' ',name,pin)

    def test_endless_restores_the_second_occurrence_without_moving_u09_members(self):
        path='src/features/direct/curriculumLV4Unit9.json'
        name,pin=fixture.ENDLESS_U09
        proof=json.loads((ROOT/name).read_bytes())
        self.assertEqual(list(proof['files']),[path])
        current=(ROOT/path).read_bytes().replace(b'\r\n',b'\n')
        self.assertEqual(hashlib.sha256(current).hexdigest(),proof['files'][path]['afterHash'])
        prior=fixture.project_layer(ROOT,path,current,name,pin)
        previous=json.loads((ROOT/fixture.CARDS_U09[0]).read_bytes())
        self.assertEqual(hashlib.sha256(prior).hexdigest(),previous['files'][path]['afterHash'])
        for state in ('beforeWordIds','afterWordIds'):
            self.assertEqual(proof['practiceProjection'][state],previous['practiceProjection']['afterWordIds'])
        self.assertEqual(fixture.project_layer(ROOT,path,prior,name,pin),prior)
        with self.assertRaisesRegex(ValueError,'complete file drift'):
            fixture.project_layer(ROOT,path,current+b' ',name,pin)

    def test_related_links_change_only_their_unit_and_restore_exact_bytes(self):
        for (name,pin),unit in fixture.RELATED_LINKS:
            with self.subTest(unit=unit):
                path=f'src/features/direct/curriculumLV4Unit{unit}.json'
                proof=json.loads((ROOT/name).read_text(encoding='utf-8'))
                self.assertEqual(hashlib.sha256(fixture.encoded(proof)).hexdigest(),pin)
                self.assertEqual(proof['unit'],unit)
                self.assertEqual(list(proof['files']),[path])
                spec=proof['files'][path]
                original=(ROOT/path).read_bytes()
                current=original.replace(b'\r\n',b'\n')
                current=fixture.project_layer(ROOT,path,current,*fixture.ENDLESS_U09)
                current=fixture.project_layer(ROOT,path,current,*fixture.ALIASES_U14)
                for layer,_ in fixture.RELATED_CARDS:
                    current=fixture.project_layer(ROOT,path,current,*layer)
                self.assertEqual(hashlib.sha256(current).hexdigest(),spec['afterHash'])
                prior=fixture.project_layer(ROOT,path,current,name,pin)
                self.assertEqual(hashlib.sha256(prior).hexdigest(),spec['beforeHash'])
                self.assertEqual(fixture.project_layer(ROOT,path,prior,name,pin),prior)
                with self.assertRaisesRegex(ValueError,'complete file drift'):
                    fixture.project_layer(ROOT,path,current+b' ',name,pin)
                self.assertEqual((ROOT/path).read_bytes(),original)

    def test_increments_have_exact_current_and_prior_bytes(self):
        increments=[(fixture.HEADWORDS_U16,16),(fixture.HEADWORDS_U15,15),(fixture.HEADWORDS_U14,14),(fixture.HEADWORDS_U13,13),(fixture.HEADWORDS_U12,12),(fixture.HEADWORDS_U11,11),(fixture.HEADWORDS_U10,10),(fixture.HEADWORDS_U09,9),(fixture.ISOLATED_U08,8),(fixture.HEADWORDS_U05,5),(fixture.HEADWORDS_U04,4),(fixture.EMBARRASSING_U03,3),(fixture.NYLON_U24,24),(fixture.HEADWORDS_U23,23),(fixture.DISGUSTING_U22,22),(fixture.PAGE228_U21,21),(fixture.AVENGE_U23,23)]
        successors=[fixture.LV3_U03_CARDS,fixture.SUPPLEMENTS_U19,fixture.ENDLESS_U09,fixture.NOTWITHSTANDING_U05,*fixture.SHARED_ADJECTIVES.values(),fixture.REUSE_U23,fixture.REUSE_U22,fixture.REUSE_U21,fixture.REUSE_U16,fixture.ALIASES_U14,fixture.BRITISH_U13,fixture.PLURAL_U12,fixture.PLURAL_U05]
        for layer,unit in fixture.RELATED_CARDS:
            self.check_increment(layer,unit,successors)
            successors.append(layer)
        successors.extend(layer for layer,_ in fixture.RELATED_LINKS)
        for layer,unit in increments:
            self.check_increment(layer,unit,successors)
            successors.append(layer)

    def test_lv3_u03_restores_five_files(self):
        self.check_increment(fixture.LV3_U03_CARDS,3,level='LV3')

    def check_increment(self,layer,unit,successors=(),level='LV4'):
        name,pin=layer
        proof=json.loads((ROOT/name).read_text(encoding='utf-8'))
        self.assertEqual(hashlib.sha256(fixture.encoded(proof)).hexdigest(),pin)
        self.assertEqual(set(proof['files']),{
            'public/data/v1/words.json','public/data/v1/meta.json','public/data/v1/sa-pack.json',
            'src/features/direct/wordCatalog.json',f'src/features/direct/curriculum{level}Unit{unit}.json'})
        for path,spec in proof['files'].items():
            with self.subTest(path=path):
                raw=(ROOT/path).read_bytes().replace(b'\r\n',b'\n')
                for successor in successors:
                    raw=fixture.project_layer(ROOT,path,raw,*successor)
                self.assertEqual(hashlib.sha256(raw).hexdigest(),spec['afterHash'])
                prior=fixture.project_layer(ROOT,path,raw,name,pin)
                self.assertEqual(hashlib.sha256(prior).hexdigest(),spec['beforeHash'])
                self.assertEqual(fixture.project_layer(ROOT,path,prior,name,pin),prior)
                with self.assertRaisesRegex(ValueError,'complete file drift'):
                    fixture.project_layer(ROOT,path,raw+b' ',name,pin)

    def test_all_ten_files_restore_exact_baseline_without_writes(self):
        for path,spec in self.proof['files'].items():
            with self.subTest(path=path):
                actual=(ROOT/path).read_bytes();raw=before_december_mapping(path,actual)
                current=fixture.project_layer(ROOT,path,raw,SUCCESSOR,self.successor_pin)
                restored=fixture.project_layer(ROOT,path,current,MANIFEST,self.pin)
                self.assertEqual(hashlib.sha256(restored).hexdigest(),spec['beforeHash'])
                self.assertEqual((ROOT/path).read_bytes(),actual)

    def test_successor_restores_exact_six_word_additions_and_rejects_drift(self):
        self.assertEqual(self.successor['newIds'],6)
        self.assertEqual(len(self.successor['mappedItems']),6)
        for path,spec in self.successor['files'].items():
            actual=(ROOT/path).read_bytes();raw=before_december_mapping(path,actual)
            restored=fixture.project_layer(ROOT,path,raw,SUCCESSOR,self.successor_pin)
            self.assertEqual(hashlib.sha256(restored).hexdigest(),spec['beforeHash'])
            self.assertEqual((ROOT/path).read_bytes(),actual)
        path='public/data/v1/words.json'
        rows=json.loads((ROOT/path).read_text(encoding='utf-8'));rows[0]['word']='unapproved drift'
        with self.assertRaisesRegex(ValueError,'complete file drift'):
            fixture.project_layer(ROOT,path,fixture.encoded(rows,2)+b'\n',SUCCESSOR,self.successor_pin)

    def test_current_starter_projects_to_authenticated_old_checkpoint(self):
        raw=(ROOT/'public/data/v1/sa-pack.json').read_bytes()
        restored=fixture.project(ROOT,'public/data/v1/sa-pack.json',raw)
        self.assertEqual(hashlib.sha256(restored).hexdigest(),json.loads((ROOT/fixture.MANIFEST).read_text(encoding='utf-8'))['files']['public/data/v1/sa-pack.json']['beforeHash'])

    def test_unrelated_row_change_is_rejected(self):
        path='public/data/v1/words.json'
        rows=json.loads((ROOT/path).read_text(encoding='utf-8'));rows[0]['word']='unapproved drift'
        with self.assertRaisesRegex(ValueError,'complete file drift'):
            fixture.project_layer(ROOT,path,fixture.encoded(rows,2)+b'\n',MANIFEST,self.pin)
