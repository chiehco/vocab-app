import {expect,it} from 'vitest';
import {readFileSync} from 'node:fs';
import {beforeLV4LaterUnitsText,beforeLV4Rows} from './lv4Published.testSupport';
import proof from '../../../docs/lv4-releases-20261122/U11.json';
import u24 from '../../../docs/issue60/w1/lv4-u24-related-cards.json';
import u12 from '../../../docs/issue60/w1/lv4-u12-headwords.json';

type Row=Record<string,unknown>;
const wordPath='public/data/v1/words.json';
const word=(JSON.parse(beforeLV4LaterUnitsText(wordPath,readFileSync(wordPath,'utf8').replace(/\r\n/g,'\n'),11)) as Row[]).find(row=>row.wordId==='W003866')!;
const previous={...word};
for(const op of proof.files['public/data/v1/words.json'].operations)if(op.selector.wordId===word.wordId)previous[op.field]=op.before;

it('retains nested partial-fixture selection, unrelated fields and the caller input',()=>{
 const input={outer:[{rows:[{...word,unlisted:'keep'}]}],unrelated:{wordId:'other',usagePattern:'untouched'}};
 const saved=structuredClone(input);
 expect(beforeLV4Rows('words',input)).toEqual({outer:[{rows:[{...previous,unlisted:'keep'}]}],unrelated:input.unrelated});
 expect(input).toEqual(saved);
});

it('rejects duplicate identities at different depths, including shared object references',()=>{
 expect(()=>beforeLV4Rows('words',{one:[word],two:{row:structuredClone(word)}})).toThrow(/selector identity drift/);
 expect(()=>beforeLV4Rows('words',{one:[word],two:{row:word}})).toThrow(/selector identity drift/);
});

it('still rejects unknown recorded fields instead of treating an indexed identity as approval',()=>{
 expect(()=>beforeLV4Rows('words',[{...word,usagePattern:'unrecorded'}])).toThrow(/field drift/);
 expect(()=>beforeLV4Rows('words',[{...word,usagePatternZh:'unrecorded'}])).toThrow(/field drift/);
});

it('keeps missing rows and primitive partial fixtures unchanged',()=>{
 for(const input of [undefined,null,[],[null,3,'unchanged'],{rows:[{wordId:'other',note:'keep'}]}])expect(beforeLV4Rows('words',input)).toEqual(input);
});

it('removes only exact added cards from partial rows and isolates each call',()=>{
 const [a,b]=u12.files[wordPath].appendedRows.map(entry=>entry.row);
 const keep={wordId:'other',nested:[null,{wordId:'unrelated'}]};
 const rows=[a,keep,b], saved=structuredClone(rows);
 expect(beforeLV4Rows('words',rows)).toEqual([keep]);
 expect(beforeLV4Rows('words',[b,keep])).toEqual([keep]);
 expect(()=>beforeLV4Rows('words',[{...a,meaningZh:'changed'}])).toThrow(/appended row drift/);
 expect(rows).toEqual(saved);
});

it('counts nested appended identities, including aliases, before checking the container',()=>{
 const row=u12.files[wordPath].appendedRows[0].row;
 for(const nested of [row,structuredClone(row)]){
  expect(()=>beforeLV4Rows('words',[row,{nested:[[nested]]}])).toThrow(/appended row identity drift/);
 }
 expect(()=>beforeLV4Rows('words',[{nested:[row]}])).toThrow(/appended row container drift/);
});

it('checks earlier identities after several removals and leaves failed inputs intact',()=>{
 const added=u24.files[wordPath].appendedRows.map(entry=>entry.row);
 const first=added[0],last=added.at(-1)!;
 const keep={wordId:'keep',nested:[{wordId:'unrelated'}]};
 const rows=[last,keep,first,...added.slice(1,-1)];
 const saved=structuredClone(rows);
 expect(beforeLV4Rows('words',rows)).toEqual([keep]);
 expect(rows).toEqual(saved);
 for(const duplicate of [first,structuredClone(first)]){
  const bad=[...rows,{nested:[duplicate]}];
  expect(()=>beforeLV4Rows('words',bad)).toThrow(/appended row identity drift/);
  expect(bad.slice(0,rows.length)).toEqual(saved);
 }
 expect(()=>beforeLV4Rows('words',[{...first,pos:'changed'},last])).toThrow(/appended row drift/);
 expect(beforeLV4Rows('words',[keep,last])).toEqual([keep]);
});
