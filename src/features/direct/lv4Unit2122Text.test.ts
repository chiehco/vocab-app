import {beforeReuseU22PracticeIds,beforeReuseU21PracticeIds,nextPartialExpectedPracticeCount} from './lv4Published.testSupport';
import 'fake-indexeddb/auto';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { readFileSync } from 'node:fs';
import { beforeLV4PublishedText } from './lv4Published.testSupport';
import source21 from '../../../scripts/sources/LV4Unit21.json';
import source22 from '../../../scripts/sources/LV4Unit22.json';
import pack from '../../../public/data/v1/sa-pack.json';
import { allQuestions, findUnit, templateGroup, validGroup } from './model';
import { groupWordIds, resolveGroupWords } from './groupScope';
import { textbookUnits } from '../vocabulary/textbookCatalog';
import { practiceIds, reviewedExample } from '../vocabulary/model';
import { contentDb } from '../../db/contentDb';
import { progressDb } from '../../db/progressDb';
import { ensureContentAvailable } from '../../db/seed';

beforeEach(async () => {
  await Promise.all([...contentDb.tables, ...progressDb.tables].map(table => table.clear()));
});
afterEach(() => vi.unstubAllGlobals());

for (const [source, count, usage, mapped] of [[source21,106,47,76],[source22,119,52,87]] as const) {
  const unit=findUnit(source.unit,'LV4')!;
  const rows=[...source.headwords,...source.related];
  // Literal transcription guards use the authenticated pre-correction source.
  // Delivery, identities, question availability and live card loading stay current.
  const path=`src/features/direct/curriculumLV4Unit${source.unit}.json`;
  const sourceItems=(JSON.parse(beforeLV4PublishedText(path,readFileSync(path,'utf8').replace(/\r\n/g,'\n'))) as {learningItems:typeof unit.items}).learningItems;
  it(`LV4 U${source.unit} keeps source scope and disables pending textbook practice`, () => {
    expect(unit.deliveryMode).toBe('text_only');
    expect(textbookUnits.find(u=>u.level==='LV4'&&u.unit===source.unit)).toMatchObject({count,usageCount:usage});
    expect(sourceItems.filter(i=>i.kind==='vocabulary').map(i=>[i.displayWord,i.sourcePage,i.sourceRole,i.sensePos,i.chapterMeaningsZh,i.officialWordId]))
      .toEqual(rows.map(r=>[r.word,r.sourcePage,r.role,r.sourcePos,r.chapterMeaningsZh,r.officialWordId]));
    expect(sourceItems.filter(i=>i.kind==='grammar').map(i=>[i.pattern,i.sourcePage,i.explanationZh]))
      .toEqual(source.usage.map(r=>[r.label,r.sourcePage,r.explanationZh]));
    expect(new Set(unit.items.map(i=>i.learningItemId)).size).toBe(count+usage);
    expect(unit.questions).toEqual([]);
    expect(practiceIds(unit.items)).toEqual([]);
    expect(unit.items.every(i=>!i.illustration&&!i.originalExample&&!i.officialSenseId&&!reviewedExample(i))).toBe(true);
    expect(allQuestions.some(q=>unit.items.some(i=>i.learningItemId===q.learningItemId))).toBe(false);
    for (const row of rows.filter(r=>r.officialWordId)) {
      expect(pack.words.find(w=>w.wordId===row.officialWordId)?.word).toBe(row.word);
    }
  });
  it(`LV4 U${source.unit} resolves every formal card after a one-fetch empty installation`, async () => {
    vi.stubGlobal('fetch',vi.fn(async()=>new Response(JSON.stringify(pack))));
    await ensureContentAvailable();
    const group=templateGroup(unit.templateId),ids=groupWordIds(group);
    expect(validGroup(group)).toBe(true);
    expect(group.itemIds).toHaveLength(count+usage);
    expect(ids).toHaveLength(nextPartialExpectedPracticeCount(source.unit,mapped));
    expect(await contentDb.words.bulkGet(ids)).not.toContain(undefined);
    expect(resolveGroupWords(group,await contentDb.words.toArray())).toHaveLength(nextPartialExpectedPracticeCount(source.unit,mapped));
    expect(fetch).toHaveBeenCalledTimes(1);
    expect(String(vi.mocked(fetch).mock.calls[0][0])).toContain('sa-pack.json');
  });
}

it('links U21 noun forms without changing their printed number or global variants',()=>{
  const unit=findUnit(21,'LV4')!;
  const ids=groupWordIds(templateGroup(unit.templateId));
  const prior=beforeReuseU21PracticeIds(ids);
  expect(prior).toHaveLength(98);
  const expected=[...prior];
  for(const [id,word,gloss,page,parent,key,index,card,variants,level,status,meaningZh] of [
    ['W002061','bacterium','細菌（複數為 bacteria）',227,'germ','LI-LV4U21-V066',63,
      'bacteria',['bacteria'],'LV3','reviewed','pl. 細菌；細菌；桿菌'],
    ['W001191','congratulations','恭賀（恆用複數）',230,'congratulate','LI-LV4U21-V078',75,
      'congratulation(s)',['congratulation','congratulations'],'LV2','draft','祝賀；恭喜；祝賀詞；祝賀語'],
  ] as const){
    expect(source21.related.filter(r=>r.word===word)).toMatchObject([{
      sourcePage:page,parentWord:parent,sourcePos:'n.',chapterMeaningsZh:gloss,officialWordId:null,
    }]);
    expect(unit.items.filter(i=>i.officialWordId===id)).toMatchObject([{
      learningItemId:key,displayWord:word,sourcePage:page,sourceRole:'related',sensePos:'n.',
      chapterMeaningsZh:gloss,targetMeaningZh:gloss,lexemeRef:id,officialSenseId:null,
      practiceMode:'read_only',review:'source_checked_text_only',
    }]);
    expect(pack.words.filter(w=>w.wordId===id||w.word===word)).toMatchObject([{
      wordId:id,word:card,pos:'n.',level,wordVariants:variants,status,meaningZh,
    }]);
    expect(prior).not.toContain(id);
    expected.splice(index,0,id);
    expect(()=>beforeReuseU21PracticeIds(ids.filter(v=>v!==id))).toThrow('unrecorded');
  }
  expect(ids).toEqual(expected);
  expect(()=>beforeReuseU21PracticeIds([...ids,ids[63]])).toThrow('unrecorded');
});

it('keeps both U22 spellings on page 245 but assigns just one existing card',()=>{
  const unit=findUnit(22,'LV4')!;
  const ids=groupWordIds(templateGroup(unit.templateId));
  const prior=beforeReuseU22PracticeIds(ids);
  expect(prior).toHaveLength(113);
  expect(prior).not.toContain('W001172');
  expect(ids).toEqual([...prior,'W001172']);
  expect(()=>beforeReuseU22PracticeIds(prior)).toThrow('unrecorded');
  expect(()=>beforeReuseU22PracticeIds([...ids,'W001172'])).toThrow('unrecorded');
  const forms=[
    ['roach','n.','蟑螂（是 cockroach 的縮寫）','LI-LV4U22-V118'],
    ['cockroach','','蟑螂','LI-LV4U22-V119'],
  ];
  expect(source22.related.filter(r=>r.sourcePage===245&&r.parentWord==='creep')).toMatchObject(
    [
      {word:'crawl',sourcePos:'vi.',chapterMeaningsZh:'爬',officialWordId:'W002203'},
      ...forms.map(([word,sourcePos,chapterMeaningsZh])=>({word,sourcePos,chapterMeaningsZh,officialWordId:null})),
    ],
  );
  expect(unit.items.filter(i=>i.displayWord==='crawl')).toMatchObject([{officialWordId:'W002203'}]);
  expect(unit.items.filter(i=>i.officialWordId==='W001172')).toMatchObject(
    forms.map(([displayWord,sensePos,gloss,learningItemId])=>({
      learningItemId,displayWord,sensePos,sourcePage:245,sourceRole:'related',
      chapterMeaningsZh:gloss,targetMeaningZh:gloss,lexemeRef:'W001172',officialSenseId:null,
      practiceMode:'read_only',review:'source_checked_text_only',
    })),
  );
  expect(pack.words.filter(w=>w.wordId==='W001172'||w.word==='roach'||w.word==='cockroach')).toMatchObject([{
    wordId:'W001172',word:'cockroach/roach',pos:'n.',level:'LV2',status:'draft',
    wordVariants:['cockroach','roach'],meaningZh:'蟑螂；斜齒鯿；使成凹狀',
  }]);
});

it('keeps checked U21/U22 body coverage and printed numbering',()=>{
  expect(source21.headwords).toHaveLength(46);
  expect(source21.headwords.filter(r=>r.printedNumber).map(r=>r.printedNumber)).toEqual(Array.from({length:40},(_,i)=>i+1));
  expect(source21.photos.map(p=>p.page)).toEqual(Array.from({length:10},(_,i)=>i+225));
  expect(source21.boundaryEvidence.missingPages).toEqual([]);
  expect(source22.headwords).toHaveLength(46);
  expect(source22.headwords.filter(r=>r.printedNumber).map(r=>r.printedNumber)).toEqual(Array.from({length:42},(_,i)=>i+1));
  expect(source22.photos.map(p=>p.page)).toEqual(Array.from({length:11},(_,i)=>i+235));
  expect(source22.boundaryEvidence.missingPages).toEqual([]);
  expect(source21.boundaryEvidence).toMatchObject({nextUnitPage:235,notesPage:null});
  expect(source22.boundaryEvidence).toMatchObject({notesPage:246,nextUnitPage:247});
  expect(source21.photos[0].path).toContain('20260814_054231.jpg');
  expect(findUnit(21,'LV4')!.items.find(i=>i.displayWord==='wizard')).toMatchObject({sourcePage:225,sourceRole:'unnumbered_headword'});
});
