import {lv4ReleaseSnapshot,beforeSharedU21PracticeIds,beforeSharedU21Text} from '../direct/lv4Published.testSupport';
import {beforeDecemberKnownResolverSource} from '../direct/lv4Published.testSupport';
import {expect,it} from 'vitest';
import {createHash} from 'node:crypto';
import {readFileSync} from 'node:fs';
import cards from './lv4DecemberMappingApprovedCards.json';
import proof from '../../../docs/lv4-releases-20261203/december-mapping-approved.json';
import {approvedCurriculumItem,approvedCurriculumCards,approvedWordIllustration,additionalCurriculumPictures} from './approvedCurriculum';
import {canUsePicturePrompt} from '../wordbeast/picturePrompt';
import {unitsFor} from './textbookCatalog';
import {beforeDecemberMappingDataText,beforeDecemberMappingPracticeIds,beforeDecemberMappingResolverSource,beforeLV4ResolverSource} from '../direct/lv4Published.testSupport';
import {beforeDecemberTailPracticeIds,beforeNextPartialPracticeIds} from '../direct/lv4Published.testSupport';
const text=(p:string)=>beforeSharedU21Text(p,readFileSync(p,'utf8').replaceAll('\r\n','\n'));
const hash=(s:string|Buffer)=>createHash('sha256').update(s).digest('hex');

it('registers precisely the19 approved D152/D153 pairs with the approved investor revision',()=>{
 expect(cards).toEqual(proof.cards);expect(cards).toHaveLength(19);expect(proof.assets).toHaveLength(19);
 expect(proof.userApproval).toMatchObject({decision:'D-152+D-153',newApprovedPairs:19,existingExactReuses:0});
 expect(proof.newIds).toBe(19);expect(proof.newMotherWords).toBe(0);
 expect(cards.filter(c=>c.approval.source==='D-153').map(c=>c.reviewId)).toEqual(['U09-41']);
 for(const c of cards){
  expect(approvedCurriculumItem(c.learningItemId)).toEqual(c);expect(approvedCurriculumCards(c.displayWord,c.officialWordId)).toContainEqual(c);
  expect(hash(readFileSync('public/'+c.illustration.path))).toBe(c.approval.publishedSha256);
  expect(hash(c.illustration.captionEn+'\n'+c.illustration.captionZh)).toBe(c.approval.captionSha256);
  const old=proof.runtimeBefore.find(r=>r.learningItemId===c.learningItemId)! as {primary:{path:string;captionEn:string;captionZh:string}|null;formalHeadword:string;pictureAllowed:boolean};
  expect(canUsePicturePrompt(c.officialWordId,old.formalHeadword)).toBe(old.pictureAllowed);
  if(old.primary)expect(approvedWordIllustration(old.formalHeadword,c.officialWordId)).toEqual(old.primary);
  else if(old.pictureAllowed)expect(approvedWordIllustration(old.formalHeadword,c.officialWordId)).toBeUndefined();
  else expect(approvedWordIllustration(old.formalHeadword,c.officialWordId)).toEqual(c.illustration);
  if(c.secondaryOnGeneralCard)expect(additionalCurriculumPictures(old.formalHeadword,c.officialWordId,old.primary?.path)).toContainEqual(c);
 }
});

it('adds only nineteen existing mother IDs and nineteen source mappings without changing earlier words or examples',()=>{
 const words=JSON.parse(text('public/data/v1/words.json'));expect(words).toHaveLength(6125);
 const pack=JSON.parse(text('public/data/v1/sa-pack.json'));
 for(const word of proof.newWords){expect(words.find((w:{wordId:string})=>w.wordId===word.wordId)).toEqual(word);expect(pack.words.find((w:{wordId:string})=>w.wordId===word.wordId)).toEqual(word);expect(word.status).toBe('draft');}
 expect(proof.formalWordsBefore).toHaveLength(0);
 expect(proof.mappedItems).toHaveLength(19);
 for(const m of proof.mappedItems){const unit=JSON.parse(text(m.path));expect(unit.learningItems.find((r:{learningItemId:string})=>r.learningItemId===m.learningItemId)).toEqual(m.after);expect(m.after.officialSenseId).toBeNull();}
 for(const [path,sha]of Object.entries(proof.protectedSourceLfHashes))expect(hash(text(path))).toBe(sha);
});

it('authenticates the nineteen inserted rows and rejects unrelated data or resolver mutations',()=>{
 const paths=Object.keys(proof.files);
 const snapshot=lv4ReleaseSnapshot('decemberMapping',Object.fromEntries(
  paths.map(path=>[path,readFileSync(path,'utf8').replaceAll('\r\n','\n')]),
 ));
 for(const [path,spec]of Object.entries(proof.files)){
  expect(hash(snapshot[path].after)).toBe(spec.afterHash);
  expect(hash(snapshot[path].before)).toBe(spec.beforeHash);
 }
 const changed=JSON.parse(snapshot['public/data/v1/words.json'].after);changed[0].meaningZh='unapproved';expect(()=>beforeDecemberMappingDataText('public/data/v1/words.json',JSON.stringify(changed,null,2)+'\n')).toThrow();
 const current=beforeDecemberKnownResolverSource(proof.path,text(proof.path));expect(current).toBe(proof.afterText);expect(beforeDecemberMappingResolverSource(proof.path,current)).toBe(proof.beforeText);
 expect(()=>beforeLV4ResolverSource(proof.path,current+'\n// unrelated\n')).toThrow();
});

it('adds exactly nineteen practice memberships and retains every existing member in order',()=>{
 const units=unitsFor({track:'7000',publisher:'ivy',volume:'LV4'});
 expect(proof.practiceProjection.reduce((n,u)=>n+u.addedWordIds.length,0)).toBe(19);
 for(const u of proof.practiceProjection){const ids=beforeSharedU21PracticeIds(u.unit,units.find(row=>row.unit===u.unit)!.wordIds);expect(ids).toEqual(u.afterWordIds);expect(beforeDecemberMappingPracticeIds(u.unit,ids)).toEqual(u.beforeWordIds);}
 expect(()=>beforeDecemberMappingPracticeIds(6,[...proof.practiceProjection.find(u=>u.unit===6)!.afterWordIds,'W999999'])).toThrow('unrecorded practice membership changed');
});

it('keeps authenticated practice checkpoints idempotent across successive release layers',()=>{
 const units=unitsFor({track:'7000',publisher:'ivy',volume:'LV4'});
 for(const u of proof.practiceProjection){
  const current=units.find(row=>row.unit===u.unit)!.wordIds;
  const tail=beforeDecemberTailPracticeIds(u.unit,current);
  expect(beforeDecemberTailPracticeIds(u.unit,tail)).toEqual(tail);
  const partial=beforeNextPartialPracticeIds(u.unit,tail);
  expect(beforeNextPartialPracticeIds(u.unit,partial)).toEqual(partial);
  expect(()=>beforeDecemberTailPracticeIds(u.unit,[...tail,'W999999'])).toThrow('unrecorded practice membership changed');
 }
});
