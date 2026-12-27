import {readFileSync} from 'node:fs';
import {lv3BeforeAudit,lv3BeforeAuditDatasets} from './lv3Audit.testSupport';
import {expect} from 'vitest';
import current from './curriculumLV2Unit50.json';
import corrections from '../../../docs/unit-audit-20261105/LV2-U50-curriculum-patches.json';
import main from '../../../docs/unit-audit-20261105/LV2-U50-patches.json';
import notes from '../../../docs/unit-audit-20261105/LV2-U50-notes-patches.json';
import forms from '../../../docs/unit-audit-20261105/LV2-U50-verified-forms-patches.json';
import {restoreRecordedAuditPatch} from '../../db/unitAudit.testSupport';
export function lv2Unit50BeforeAudit(value:typeof current){
 const copy=structuredClone(value);expect(copy.learningItems).toHaveLength(160);
 expect(new Set(copy.learningItems.map(i=>i.learningItemId)).size).toBe(160);
 for(const p of corrections.patches){const row=copy.learningItems.find(i=>i.learningItemId===p.id) as Record<string,unknown>|undefined;expect(row).toBeDefined();expect(row!.sourcePage).toBe(p.sourcePage);for(const[k,v]of Object.entries(p.after)){expect(row![k]).toEqual(v);expect(Object.hasOwn(p.before,k)).toBe(true);}Object.assign(row!,p.before);}
 return copy;
}
// Each comparison starts with fresh files and one authenticated LV3 chain.
// These are complete public collections, so missing audited IDs are not allowed.
export function lv2Unit50FormalDatasets():Record<string,Record<string,unknown>[]>{
 const names=['words','senses','examples','notes'];
 const documents=Object.fromEntries(names.map(name=>[
  name,JSON.parse(readFileSync('public/data/v1/'+name+'.json','utf8')),
 ]));
 const projected=lv3BeforeAuditDatasets(documents);
 return Object.fromEntries(names.map(name=>{
  const rows=projected[name];
  if(!Array.isArray(rows))throw new Error('Expected complete collection: '+name);
  return [name,rows];
 }));
}

// Project only the exact U50 edits away for preceding checkpoint assertions.
// The original U47 hashes remain unchanged and still cover every other field.
export function lv2Unit50BeforeFormalAudit<T>(dataset:string,value:T,projection:'current'|'u50_checkpoint'='current'):T{
 const copy=projection==='current'?lv3BeforeAudit(dataset,value):structuredClone(value);
 if(!Array.isArray(copy))return copy;
 for(const p of [...main.patches,...notes.patches,...forms.patches].reverse().filter(p=>p.dataset===dataset)){
  const matches=(copy as Record<string,unknown>[]).filter(row=>row[p.key]===p.id);
  expect(matches).toHaveLength(1);restoreRecordedAuditPatch(dataset,matches[0],p);
 }
 return copy;
}
