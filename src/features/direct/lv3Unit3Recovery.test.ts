import {beforeNextPartialDataText,beforeLV3U03CardsText} from './lv4Published.testSupport';
import {readFileSync,readdirSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {expect,it} from 'vitest';
import pack from './curriculumLV3Unit3.json';
import source from '../../../scripts/sources/LV3Unit3.json';
import starter from '../../../public/data/v1/sa-pack.json';
import words from '../../../public/data/v1/words.json';
import extension from '../../../docs/lv3-u03-recovery-20261122/starter-extension.json';
import {beforeU03Starter,beforeU03StarterText,beforeU03DirectNames} from './lv3U03Starter.testSupport';
import {findUnit,templateGroup} from './model';
import {groupWordIds} from './groupScope';
import {textbookUnits} from '../vocabulary/textbookCatalog';

it('makes all 24 LV3 units available and retains the recovered 35 main words and six phrases',()=>{
  expect(textbookUnits.filter(u=>u.level==='LV3').map(u=>u.unit)).toEqual(Array.from({length:24},(_,n)=>n+1));
  expect(findUnit(3,'LV3')?.items).toEqual(pack.learningItems);
  expect(pack.learningItems).toHaveLength(122);
  expect(pack.learningItems.filter(i=>i.kind==='vocabulary')).toHaveLength(116);
  expect(source.headwords).toHaveLength(35);
  expect(source.usage.map(i=>i.label)).toEqual(['in practice','in the beginning','the subtropical zone','the temperate zone','the frigid zone','have a runny nose']);
  expect(pack.learningItems.every(i=>!('illustration' in i)&&!('originalExample' in i)&&i.practiceMode==='read_only')).toBe(true);
});

it('links only two existing LV3 cards and restores the recovered lesson byte for byte',()=>{
  const path='src/features/direct/curriculumLV3Unit3.json';
  const original=JSON.parse(beforeLV3U03CardsText(path,JSON.stringify(pack,null,2)+'\n')) as typeof pack;
  const ids=original.learningItems.flatMap(r=>r.officialWordId?[r.officialWordId]:[]);
  for(const [word,id,page,pos,meaning,index,photo] of [
    ['notwithstanding','W006096',26,'prep.','儘管',47,'ac2d4b7b71be6d03e238a878ac0a56f2b0a58eeeadabe59d2c25697431bfc31c'],
    ['eventually','W006099',27,'adv.','最後',54,'128fcb3879ba6eb75e7e0cfcf29cf80cfcb814ae3e72d7f49b31a511edaaeb29'],
  ] as const){
    const learningItemId='LI-LV3U03-'+word;
    expect(source.photos.filter(p=>p.page===page).map(p=>p.sha256.toLowerCase())).toEqual([photo]);
    expect(source.related.filter(r=>r.word===word)).toMatchObject([{
      learningItemId,sourcePage:page,sourcePos:pos,chapterMeaningsZh:meaning,officialWordId:null,
    }]);
    const rows=original.learningItems.filter(r=>r.learningItemId===learningItemId);
    expect(rows).toMatchObject([{
      displayWord:word,sourcePage:page,sourceRole:'related',sensePos:pos,targetMeaningZh:meaning,
      chapterMeaningsZh:meaning,lexemeRef:id,officialWordId:id,officialSenseId:null,
      review:'source_checked_text_only',practiceMode:'read_only',
    }]);
    expect(ids[index]).toBe(id);
    for(const cards of [words,starter.words]){
      expect(cards.filter(w=>w.wordId===id||w.wordVariants.includes(word))).toMatchObject([{
        wordId:id,word,pos,meaningZh:meaning,level:'LV3',status:'reviewed',
      }]);
    }
    Object.assign(rows[0],{lexemeRef:word,officialWordId:null});
  }
  const prior=original.learningItems.flatMap(r=>r.officialWordId?[r.officialWordId]:[]);
  expect(prior).toHaveLength(96);
  expect(ids.filter(id=>id!=='W006096'&&id!=='W006099')).toEqual(prior);
  expect(createHash('sha256').update(JSON.stringify(original,null,2)+'\n').digest('hex'))
    .toBe('c7bbf7549fe0ee8377a87a6a6def39c8b0c6f64f96c46110de8865d8f906b3dc');
});

it('provides all 116 mappings on a fresh starter installation',()=>{
  const ids=groupWordIds(templateGroup(3,'LV3'));
  expect(ids).toHaveLength(116);
  expect(ids.every(id=>starter.words.some(w=>w.wordId===id))).toBe(true);
  for(const id of ids)expect(starter.words.find(w=>w.wordId===id)).toEqual(words.find(w=>w.wordId===id));
  expect(JSON.parse(beforeNextPartialDataText('public/data/v1/sa-pack.json',readFileSync('public/data/v1/sa-pack.json','utf8').replace(/\r\n/g,'\n'))).words).toHaveLength(5798);
  expect(extension.addedRows.words).toHaveLength(19);
  expect(pack.learningItems.filter(i=>i.kind==='vocabulary'&&!i.officialWordId)).toHaveLength(0);
});

it('restores the exact preceding starter without altering the current pack',()=>{
  const raw=readFileSync('public/data/v1/sa-pack.json','utf8').replace(/\r\n/g,'\n');
  const original=JSON.stringify(starter);
  const before=beforeU03StarterText(raw);
  expect(createHash('sha256').update(before).digest('hex')).toBe(extension.beforeByteHash);
  const prior=JSON.parse(before);
  expect(prior.words).toHaveLength(5779);
  const restored=beforeU03Starter(starter);
  expect(restored).toEqual(prior);
  restored.words[0].meaningZh='changed in test';
  restored.meta.counts.words=0;
  expect(extension.beforeMeta.counts.words).toBe(5779);
  expect(JSON.stringify(starter)).toBe(original);
});

it('rejects changes to added or original rows, order, metadata and raw formatting',()=>{
  for(const mode of ['added','original','order','metadata','removed']) {
    const altered=structuredClone(starter);
    if(mode==='added')altered.words[extension.addedRows.words[0].index].meaningZh='drift';
    if(mode==='original')altered.words[0].meaningZh='drift';
    if(mode==='order')altered.words.reverse();
    if(mode==='metadata')altered.meta.generatedAt='drift';
    if(mode==='removed')altered.words.pop();
    expect(()=>beforeU03Starter(altered)).toThrow(/drift/);
  }
  expect(()=>beforeU03StarterText(JSON.stringify(starter)+'\n ')).toThrow(/drift/);
});

it('keeps all 131 historical direct files and leaves unknown additions visible',()=>{
  const names=readdirSync('src/features/direct').filter(name=>name.endsWith('.json'));
  const before=beforeU03DirectNames(names);
  expect(before).toHaveLength(131);
  expect(before).toEqual(names.filter(name=>name!=='curriculumLV3Unit3.json'));
  expect(beforeU03DirectNames([...names,'unregistered.json'])).toContain('unregistered.json');
  expect(()=>beforeU03DirectNames(before)).toThrow(/identity drift/);
});
