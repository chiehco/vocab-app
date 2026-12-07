import {beforeDecemberFifthSeventhResolverSource} from '../direct/lv4Published.testSupport';
import {expect,it} from 'vitest';
import {createHash} from 'node:crypto';
import {readFileSync} from 'node:fs';
import cards from './lv4DecemberThirdFourthApprovedCards.json';
import previous from './lv4DecemberTwoPacketsApprovedCards.json';
import proof from '../../../docs/lv4-releases-20261206/december-third-fourth-approved.json';
import {approvedCurriculumItem,approvedCurriculumCards,approvedWordIllustration,additionalCurriculumPictures} from './approvedCurriculum';
import {canUsePicturePrompt} from '../wordbeast/picturePrompt';
import {unitsFor} from './textbookCatalog';
import {beforeDecemberThirdFourthResolverSource,beforeLV4ResolverSource} from '../direct/lv4Published.testSupport';
const text=(p:string)=>readFileSync(p,'utf8').replaceAll('\r\n','\n');
const hash=(s:string|Buffer)=>createHash('sha256').update(s).digest('hex');
it('exposes exactly thirty-six D158 approved pairs in both card registries',()=>{
 expect(cards).toEqual(proof.cards);expect(cards).toHaveLength(36);expect(proof.assets).toHaveLength(21);
 expect(new Set(cards.map(c=>c.officialWordId)).size).toBe(36);
 expect(proof.userApproval).toMatchObject({decision:'D-158',newApprovedPairs:36,existingArtworkNewPairs:14});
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
it('shares punishment artwork with mess and preserves fourteen prior approved artworks',()=>{
 const punishment=cards.find(c=>c.displayWord==='punishment')!,mess=cards.find(c=>c.displayWord==='mess')!;
 expect(punishment.illustration.path).toBe(mess.illustration.path);
 expect(punishment.illustration.captionEn).not.toBe(mess.illustration.captionEn);
 expect(cards.filter(c=>c.approval.existingArtworkReuse)).toHaveLength(14);
 expect(new Set(cards.map(c=>c.illustration.path)).size).toBe(33);
 for(const c of cards.filter(c=>c.approval.existingArtworkReuse)){
  const baseline=previous.find(p=>p.illustration.path===c.illustration.path)!;
  expect(baseline).toBeDefined();expect(approvedCurriculumItem(baseline.learningItemId)).toEqual(baseline);
 }
});
it('authenticates the bounded resolver change and rejects unrelated changes',()=>{
 const current=beforeDecemberFifthSeventhResolverSource(proof.path,text(proof.path));expect(current).toBe(proof.afterText);
 expect(beforeDecemberThirdFourthResolverSource(proof.path,current)).toBe(proof.beforeText);
 expect(()=>beforeLV4ResolverSource(proof.path,current+'\n// unrelated\n')).toThrow();
});
