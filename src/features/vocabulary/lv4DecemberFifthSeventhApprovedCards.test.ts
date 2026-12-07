import {beforeDecemberEighthResolverSource} from '../direct/lv4Published.testSupport';
import {expect,it} from 'vitest';
import {createHash} from 'node:crypto';
import {readFileSync} from 'node:fs';
import cards from './lv4DecemberFifthSeventhApprovedCards.json';
import previousA from './lv4DecemberTwoPacketsApprovedCards.json';
import previousB from './lv4DecemberThirdFourthApprovedCards.json';
const previous=[...previousA,...previousB];
import proof from '../../../docs/lv4-releases-20261206/december-fifth-seventh-approved.json';
import {approvedCurriculumItem,approvedCurriculumCards,approvedWordIllustration,additionalCurriculumPictures} from './approvedCurriculum';
import {canUsePicturePrompt} from '../wordbeast/picturePrompt';
import {unitsFor} from './textbookCatalog';
import {beforeDecemberFifthSeventhResolverSource,beforeLV4ResolverSource} from '../direct/lv4Published.testSupport';
const text=(p:string)=>readFileSync(p,'utf8').replaceAll('\r\n','\n');
const hash=(s:string|Buffer)=>createHash('sha256').update(s).digest('hex');
it('exposes exactly fifty-four D160 approved pairs in both card registries',()=>{
 expect(cards).toEqual(proof.cards);expect(cards).toHaveLength(54);expect(proof.assets).toHaveLength(34);
 expect(new Set(cards.map(c=>c.officialWordId)).size).toBe(54);
 expect(proof.userApproval).toMatchObject({decision:'D-160',newApprovedPairs:54,existingArtworkNewPairs:20});
 for(const c of cards){
  expect(approvedCurriculumItem(c.learningItemId)).toEqual(c);
  expect(approvedCurriculumCards(c.displayWord,c.officialWordId)).toContainEqual(c);
  expect(hash(readFileSync('public/'+c.illustration.path))).toBe(c.approval.publishedSha256);
  expect(hash(c.illustration.captionEn+'\n'+c.illustration.captionZh)).toBe(c.approval.captionSha256);
 }
});
it('retains legacy fallback pictures and quiz eligibility when a new pair is secondary',()=>{
 for(const c of cards){
  const old=proof.runtimeBefore.find(r=>r.learningItemId===c.learningItemId)!;
  expect(canUsePicturePrompt(c.officialWordId,old.formalHeadword)).toBe(old.pictureAllowed);
  expect(c.imageQuizAllowed).toBe(false);
  if(old.primary)expect(approvedWordIllustration(old.formalHeadword,c.officialWordId)).toEqual(old.primary);
  else if(old.pictureAllowed){
   expect(approvedWordIllustration(old.formalHeadword,c.officialWordId)).toBeUndefined();
   expect(additionalCurriculumPictures(old.formalHeadword,c.officialWordId)).toContainEqual(c);
  }else expect(approvedWordIllustration(old.formalHeadword,c.officialWordId)).toEqual(c.illustration);
 }
});
it('preserves original source rows, the mother-derived dictionary and all practice memberships',()=>{
 expect(proof.newIds).toBe(0);expect(proof.newMotherWords).toBe(0);
 for(const[path,sha]of Object.entries(proof.protectedSourceLfHashes))expect(hash(text(path))).toBe(sha);
 const units=unitsFor({track:'7000',publisher:'ivy',volume:'LV4'});
 for(const u of proof.practiceBaseline)expect(units.find(x=>x.unit===u.unit)!.wordIds).toEqual(u.wordIds);
});
it('preserves all old shared art and confines the three revisions to their approved pairs',()=>{
 const get=(w:string)=>cards.find(c=>c.displayWord===w)!;
 expect(get('wonderful').illustration.path).toBe(get('goal').illustration.path);
 expect(get('goal').illustration.path).toBe(get('champion').illustration.path);
 expect(get('capable').illustration.path).toBe(get('independence').illustration.path);
 expect(new Set(cards.map(c=>c.illustration.path)).size).toBe(47);
 expect(cards.filter(c=>c.approval.existingArtworkReuse)).toHaveLength(20);
 const scarce=previousB.find(c=>c.displayWord==='scarce')!;
 expect(get('hardly').illustration.path).not.toBe(scarce.illustration.path);
 expect(approvedCurriculumItem(scarce.learningItemId)).toEqual(scarce);
 expect(get('hardly').illustration.captionEn).toContain('hardly');
 for(const c of cards.filter(c=>c.approval.existingArtworkReuse)){
  const baseline=previous.find(p=>p.illustration.path===c.illustration.path)!;
  expect(baseline).toBeDefined();expect(approvedCurriculumItem(baseline.learningItemId)).toEqual(baseline);
 }
});
it('authenticates the bounded resolver change and rejects unrelated changes',()=>{
 const current=beforeDecemberEighthResolverSource(proof.path,text(proof.path));expect(current).toBe(proof.afterText);
 expect(beforeDecemberFifthSeventhResolverSource(proof.path,current)).toBe(proof.beforeText);
 expect(()=>beforeLV4ResolverSource(proof.path,current+'\n// unrelated\n')).toThrow();
});
