import generalRepairs from './generalWordIllustrationRepairs.json';
import {beforeDecemberTwoPacketsResolverSource} from '../direct/lv4Published.testSupport';
import {expect,it} from 'vitest';
import {createHash} from 'node:crypto';
import {readFileSync} from 'node:fs';
import cards from './lv4DecemberNextApprovedCards.json';
import previous from './lv4DecemberKnownApprovedCards.json';
import proof from '../../../docs/lv4-releases-20261205/december-next-approved.json';
import {approvedCurriculumItem,approvedCurriculumCards,approvedWordIllustration,additionalCurriculumPictures} from './approvedCurriculum';
import {canUsePicturePrompt} from '../wordbeast/picturePrompt';
import {unitsFor} from './textbookCatalog';
import {beforeDecemberNextResolverSource,beforeLV4ResolverSource} from '../direct/lv4Published.testSupport';
const text=(p:string)=>readFileSync(p,'utf8').replaceAll('\r\n','\n');
const hash=(s:string|Buffer)=>createHash('sha256').update(s).digest('hex');
it('exposes exactly eighteen D155 approved pairs in both card registries',()=>{
 expect(cards).toEqual(proof.cards);expect(cards).toHaveLength(18);expect(proof.assets).toHaveLength(17);
 expect(new Set(cards.map(c=>c.officialWordId)).size).toBe(18);
 expect(proof.userApproval).toMatchObject({decision:'D-155',newApprovedPairs:18,existingArtworkNewPairs:1});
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
   expect(approvedWordIllustration(old.formalHeadword, c.officialWordId)).toEqual(
    generalRepairs.find(repair => repair.officialWordId === c.officialWordId)?.illustration,
   );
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
it('reuses approved study art for conduct without replacing its distinct caption or sense',()=>{
 const conduct=cards.find(c=>c.displayWord==='conduct')!,study=previous.find(c=>c.reviewId==='U01-28')!;
 expect(conduct.illustration.path).toBe(study.illustration.path);
 expect(conduct.illustration.captionEn).toBe('She conducts an experiment on plant growth.');
 expect(conduct.illustration.captionEn).not.toBe(study.illustration.captionEn);
 expect(conduct.sensePos).toBe('vt.');expect(conduct.approval.existingArtworkReuse).toBe(true);
 expect(approvedCurriculumItem(study.learningItemId)).toEqual(study);
});
it('authenticates the bounded resolver change and rejects unrelated changes',()=>{
 const current=beforeDecemberTwoPacketsResolverSource(proof.path,text(proof.path));expect(current).toBe(proof.afterText);
 expect(beforeDecemberNextResolverSource(proof.path,current)).toBe(proof.beforeText);
 expect(()=>beforeLV4ResolverSource(proof.path,current+'\n// unrelated\n')).toThrow();
});
