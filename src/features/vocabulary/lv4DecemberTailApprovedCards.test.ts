import generalRepairs from './generalWordIllustrationRepairs.json';
import {beforeDecemberMappingDataText,beforeDecemberMappingPracticeIds,beforeDecemberMappingResolverSource} from '../direct/lv4Published.testSupport';
import {expect,it} from 'vitest';
import {createHash} from 'node:crypto';
import {readFileSync} from 'node:fs';
import cards from './lv4DecemberTailApprovedCards.json';
import proof from '../../../docs/lv4-releases-20261203/december-tail-approved.json';
import {approvedCurriculumItem,approvedCurriculumCards,approvedWordIllustration,additionalCurriculumPictures} from './approvedCurriculum';
import {canUsePicturePrompt} from '../wordbeast/picturePrompt';
import {unitsFor} from './textbookCatalog';
import {beforeDecemberTailDataText,beforeDecemberTailPracticeIds,beforeDecemberTailResolverSource,beforeLV4ResolverSource} from '../direct/lv4Published.testSupport';
const text=(p:string)=>beforeDecemberMappingDataText(p,readFileSync(p,'utf8').replaceAll('\r\n','\n'));
const hash=(s:string|Buffer)=>createHash('sha256').update(s).digest('hex');

it('registers precisely the38 approved D150/D151 pairs with the approved talent revision',()=>{
 expect(cards).toEqual(proof.cards);expect(cards).toHaveLength(38);expect(proof.assets).toHaveLength(37);
 expect(proof.userApproval).toMatchObject({decision:'D-150+D-151',newApprovedPairs:38,existingExactReuses:0});
 expect(proof.newIds).toBe(6);expect(proof.newMotherWords).toBe(0);
 expect(cards.filter(c=>c.approval.source==='D-151').map(c=>c.reviewId)).toEqual(['U16-39']);
 for(const c of cards){
  expect(approvedCurriculumItem(c.learningItemId)).toEqual(c);expect(approvedCurriculumCards(c.displayWord,c.officialWordId)).toContainEqual(c);
  expect(hash(readFileSync('public/'+c.illustration.path))).toBe(c.approval.publishedSha256);
  expect(hash(c.illustration.captionEn+'\n'+c.illustration.captionZh)).toBe(c.approval.captionSha256);
  const old=proof.runtimeBefore.find(r=>r.learningItemId===c.learningItemId)! as {primary:{path:string;captionEn:string;captionZh:string}|null;formalHeadword:string;pictureAllowed:boolean};
  expect(canUsePicturePrompt(c.officialWordId,old.formalHeadword)).toBe(old.pictureAllowed);
  if(old.primary)expect(approvedWordIllustration(old.formalHeadword,c.officialWordId)).toEqual(old.primary);
  else if(old.pictureAllowed)expect(approvedWordIllustration(old.formalHeadword, c.officialWordId)).toEqual(
    generalRepairs.find(repair => repair.officialWordId === c.officialWordId)?.illustration,
   );
  else expect(approvedWordIllustration(old.formalHeadword,c.officialWordId)).toEqual(c.illustration);
  if(c.secondaryOnGeneralCard)expect(additionalCurriculumPictures(old.formalHeadword,c.officialWordId,old.primary?.path)).toContainEqual(c);
 }
});

it('adds only six existing mother IDs and six source mappings without changing earlier words or examples',()=>{
 const words=JSON.parse(text('public/data/v1/words.json'));expect(words).toHaveLength(6106);
 const pack=JSON.parse(text('public/data/v1/sa-pack.json'));
 for(const word of proof.newWords){expect(words.find((w:{wordId:string})=>w.wordId===word.wordId)).toEqual(word);expect(pack.words.find((w:{wordId:string})=>w.wordId===word.wordId)).toEqual(word);expect(word.status).toBe('draft');}
 for(const word of proof.formalWordsBefore)expect(words.find((w:{wordId:string})=>w.wordId===word.wordId)).toEqual(word);
 expect(proof.mappedItems).toHaveLength(6);
 for(const m of proof.mappedItems){const unit=JSON.parse(text(m.path));expect(unit.learningItems.find((r:{learningItemId:string})=>r.learningItemId===m.learningItemId)).toEqual(m.after);expect(m.after.officialSenseId).toBeNull();}
 for(const [path,sha]of Object.entries(proof.protectedSourceLfHashes))expect(hash(text(path))).toBe(sha);
});

it('authenticates the six inserted rows and rejects unrelated data or resolver mutations',()=>{
 for(const [path,spec]of Object.entries(proof.files)){expect(hash(text(path))).toBe(spec.afterHash);expect(hash(beforeDecemberTailDataText(path,text(path)))).toBe(spec.beforeHash);}
 const changed=JSON.parse(text('public/data/v1/words.json'));changed[0].meaningZh='unapproved';expect(()=>beforeDecemberTailDataText('public/data/v1/words.json',JSON.stringify(changed,null,2)+'\n')).toThrow();
 const current=beforeDecemberMappingResolverSource(proof.path,text(proof.path));expect(current).toBe(proof.afterText);expect(beforeDecemberTailResolverSource(proof.path,current)).toBe(proof.beforeText);
 expect(()=>beforeLV4ResolverSource(proof.path,current+'\n// unrelated\n')).toThrow();
});

it('adds exactly six practice memberships and retains every existing member in order',()=>{
 const units=unitsFor({track:'7000',publisher:'ivy',volume:'LV4'});
 expect(proof.practiceProjection.reduce((n,u)=>n+u.addedWordIds.length,0)).toBe(6);
 for(const u of proof.practiceProjection){const ids=beforeDecemberMappingPracticeIds(u.unit,units.find(row=>row.unit===u.unit)!.wordIds);expect(ids).toEqual(u.afterWordIds);expect(beforeDecemberTailPracticeIds(u.unit,ids)).toEqual(u.beforeWordIds);}
 expect(()=>beforeDecemberTailPracticeIds(6,[...proof.practiceProjection.find(u=>u.unit===6)!.afterWordIds,'W999999'])).toThrow('unrecorded practice membership changed');
});
