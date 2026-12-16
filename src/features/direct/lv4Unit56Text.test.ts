import { beforeNotwithstandingPracticeIds, beforePluralU05PracticeIds, beforeSharedAdjectivePracticeIds,nextPartialExpectedSourceRows, nextPartialExpectedPracticeCount } from './lv4Published.testSupport';
import 'fake-indexeddb/auto';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import source5 from '../../../scripts/sources/LV4Unit5.json';
import source6 from '../../../scripts/sources/LV4Unit6.json';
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

for (const [source, count, usage, mapped] of [[source5,134,45,100],[source6,117,50,92]] as const) {
  const unit=findUnit(source.unit,'LV4')!;
  const rows=nextPartialExpectedSourceRows(source.unit,[...source.headwords,...source.related]);
  it(`LV4 U${source.unit} preserves complete checked provenance and keeps textbook practice disabled`, () => {
    expect(unit.deliveryMode).toBe('text_only');
    expect(textbookUnits.find(u=>u.level==='LV4'&&u.unit===source.unit)).toMatchObject({count,usageCount:usage});
    expect(unit.items.filter(i=>i.kind==='vocabulary').map(i=>[i.displayWord,i.sourcePage,i.sourceRole,i.sensePos,i.chapterMeaningsZh,i.officialWordId]))
      .toEqual(rows.map(r=>[r.word,r.sourcePage,r.role,r.sourcePos,r.chapterMeaningsZh,r.officialWordId]));
    expect(unit.items.filter(i=>i.kind==='grammar').map(i=>[i.pattern,i.sourcePage,i.explanationZh]))
      .toEqual(source.usage.map(r=>[r.label,r.sourcePage,r.explanationZh]));
    expect(new Set(unit.items.map(i=>i.learningItemId)).size).toBe(count+usage);
    expect(unit.questions).toEqual([]);
    expect(practiceIds(unit.items)).toEqual([]);
    expect(unit.items.every(i=>!i.illustration&&!i.originalExample&&!i.officialSenseId&&!reviewedExample(i))).toBe(true);
    expect(allQuestions.some(q=>unit.items.some(i=>i.learningItemId===q.learningItemId))).toBe(false);
    for (const row of rows.filter(r=>r.officialWordId)) {
      const expected=source.unit===5&&row.word==='circumstances'?'circumstance':row.word;
      expect(pack.words.find(w=>w.wordId===row.officialWordId)?.word).toBe(expected);
    }
  });
  it(`LV4 U${source.unit} opens every formal card in a fresh one-fetch installation`, async () => {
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

it('retains the printed U05 plural and reuses the singular U02 card once',()=>{
  expect(source5.related.filter(r=>r.word==='circumstances')).toMatchObject([{
    sourcePage:46,parentWord:'surroundings',sourcePos:'n.',officialWordId:null,
  }]);
  const item=findUnit(5,'LV4')!.items.find(r=>r.learningItemId==='LI-LV4U05-V070');
  expect(item).toMatchObject({
    displayWord:'circumstances',sourcePage:46,sourceRole:'related',sensePos:'n.',
    chapterMeaningsZh:'（抽象）環境（常用複數，常與介詞 under 並用）',
    officialWordId:'W003148',lexemeRef:'W003148',officialSenseId:null,
    practiceMode:'read_only',review:'source_checked_text_only',
  });
  expect(pack.words.filter(w=>w.wordId==='W003148'||w.word==='circumstances')).toMatchObject([{
    wordId:'W003148',word:'circumstance',pos:'n.',usagePattern:'under the circumstances; due to circumstances',
  }]);
  const ids=beforeSharedAdjectivePracticeIds(5,beforeNotwithstandingPracticeIds(5,groupWordIds(templateGroup(5,'LV4'))));
  const prior=beforePluralU05PracticeIds(5,ids);
  expect(prior).toHaveLength(131);
  expect(prior).not.toContain('W003148');
  expect(ids).toEqual([...prior.slice(0,68),'W003148',...prior.slice(68)]);
  expect(ids.slice(67,70)).toEqual(['W001315','W003148','W006205']);
  expect(groupWordIds(templateGroup(2,'LV4')).filter(id=>id==='W003148')).toHaveLength(1);
  expect(()=>beforePluralU05PracticeIds(5,prior)).toThrow('unrecorded');
  expect(()=>beforePluralU05PracticeIds(5,[...ids,'W003148'])).toThrow('unrecorded');
});

it('preserves printed U5/U6 boundaries, replacement page and distinct repeated source occurrences',()=>{
  expect(source5.headwords.filter(r=>r.printedNumber).map(r=>r.printedNumber)).toEqual(Array.from({length:33},(_,i)=>i+1));
  expect(source6.headwords.filter(r=>r.printedNumber).map(r=>r.printedNumber)).toEqual(Array.from({length:27},(_,i)=>i+1));
  expect(source5.photos.map(p=>p.page)).toEqual(Array.from({length:11},(_,i)=>i+43));
  expect(source6.photos.map(p=>p.page)).toEqual(Array.from({length:12},(_,i)=>i+55));
  expect(source5.boundaryEvidence).toMatchObject({nextUnitPage:55,nextUnitPrintedUnit:'Unit 06',notesPage:54,missingPages:[]});
  expect(source6.boundaryEvidence).toMatchObject({nextUnitPage:67,nextUnitPrintedUnit:'Unit 07',missingPages:[]});
  expect(source6.photos.find(p=>p.page===61)?.path).toContain('補拍_P.61.jpg');
  const u5=findUnit(5,'LV4')!.items,u6=findUnit(6,'LV4')!.items;
  expect(u5.find(i=>i.displayWord==='demonstration')).toMatchObject({sourcePage:48,sourceRole:'unnumbered_headword'});
  for(const [word,sourcePage,parentWord,wordId] of [
    ['occupied',43,'occupy','W006200'],['demo',48,'demonstration','W006211'],
  ] as const){
    expect(source5.related.filter(r=>r.word===word)).toMatchObject([
      {sourcePage,parentWord,officialWordId:null},
    ]);
    expect(u5.find(i=>i.displayWord===word)).toMatchObject({
      sourcePage,sourceRole:'related',officialWordId:wordId,lexemeRef:wordId,
      officialSenseId:null,practiceMode:'read_only',review:'source_checked_text_only',
    });
  }
  expect(u6.find(i=>i.displayWord==='approve')?.chapterMeaningsZh).toContain('of');
  const intensive=u6.filter(i=>i.displayWord==='intensive');
  expect(intensive.map(i=>[i.sourcePage,i.sourceRole])).toEqual([[56,'unnumbered_headword'],[55,'related']]);
  expect(new Set(intensive.map(i=>i.officialWordId)).size).toBe(1);
  expect(new Set(intensive.map(i=>i.learningItemId)).size).toBe(2);
  expect(u6.filter(i=>i.displayWord==='comment').map(i=>i.sensePos)).toEqual(['vi.','n.']);
});

it('restores the two p45 convinced phrases without reassigning any legacy usage or vocabulary ID', () => {
  const unit=findUnit(5,'LV4')!;
  const grammar=unit.items.filter(i=>i.kind==='grammar');
  const newIds=['LI-LV4U05-G044','LI-LV4U05-G045'];
  expect(grammar.filter(i=>newIds.includes(i.learningItemId)).map(i=>[i.learningItemId,i.pattern,i.sourcePage,i.explanationZh,i.practiceMode]))
    .toEqual([['LI-LV4U05-G044','be convinced of sth',45,'相信某事。','read_only'],['LI-LV4U05-G045','be convinced that...',45,'相信……。','read_only']]);
  expect(grammar.filter(i=>!newIds.includes(i.learningItemId)).map(i=>i.learningItemId))
    .toEqual(Array.from({length:43},(_,i)=>`LI-LV4U05-G${String(i+1).padStart(3,'0')}`));
  const index=grammar.findIndex(i=>i.learningItemId==='LI-LV4U05-G013');
  expect(grammar.slice(index,index+4).map(i=>i.learningItemId))
    .toEqual(['LI-LV4U05-G013','LI-LV4U05-G044','LI-LV4U05-G045','LI-LV4U05-G014']);
  expect(source5.headwords.find(row=>row.word==='convinced'))
    .toMatchObject({sourcePage:45,officialWordId:null});
  expect(unit.items.find(i=>i.learningItemId==='LI-LV4U05-V013'))
    .toMatchObject({displayWord:'convinced',sourcePage:45,lexemeRef:'W006197',officialWordId:'W006197',officialSenseId:null,practiceMode:'read_only'});
  expect(templateGroup(unit.templateId).itemIds).toHaveLength(179);
});
