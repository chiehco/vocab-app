import {beforeDecemberSixteenthNineteenthResolverSource} from '../direct/lv4Published.testSupport';
import {expect,it} from 'vitest';
import {createHash} from 'node:crypto';
import {readFileSync} from 'node:fs';
import cards from './lv4DecemberFourteenthFifteenthApprovedCards.json';
import proof from '../../../docs/lv4-releases-20261208/december-fourteenth-fifteenth-approved.json';
import {approvedCurriculumItem,approvedCurriculumCards,approvedWordIllustration,additionalCurriculumPictures} from './approvedCurriculum';
import {canUsePicturePrompt} from '../wordbeast/picturePrompt';
import {unitsFor} from './textbookCatalog';
import {beforeDecemberFourteenthFifteenthResolverSource,beforeLV4ResolverSource} from '../direct/lv4Published.testSupport';
const text=(p:string)=>readFileSync(p,'utf8').replaceAll('\r\n','\n');
const hash=(s:string|Buffer)=>createHash('sha256').update(s).digest('hex');
it('exposes exactly thirty-four D167_D168 approved pairs in both card registries',()=>{
 expect(cards).toEqual(proof.cards);expect(cards).toHaveLength(34);expect(proof.assets).toHaveLength(33);
 expect(new Set(cards.map(c=>c.officialWordId)).size).toBe(34);
 expect(proof.userApproval).toMatchObject({decision:'D-167/D-168',newApprovedPairs:33,existingExactReuses:1,existingArtworkNewPairs:0});
 for(const c of cards){
  expect(approvedCurriculumItem(c.learningItemId)).toEqual(c);
  expect(approvedCurriculumCards(c.displayWord,c.officialWordId)).toContainEqual(c);
  expect(hash(readFileSync('public/'+c.illustration.path))).toBe(c.approval.publishedSha256);
  expect(hash(c.illustration.captionEn+'\n'+c.illustration.captionZh)).toBe(c.approval.captionSha256);
 }
});
it('retains legacy fallback pictures and quiz eligibility when a new pair is secondary',()=>{
 for(const c of cards){
  const old=proof.runtimeBefore.find(r=>r.learningItemId===c.learningItemId)! as {formalHeadword:string;pictureAllowed:boolean;primary:ReturnType<typeof approvedWordIllustration>|null};
  expect(canUsePicturePrompt(c.officialWordId,old.formalHeadword)).toBe(old.pictureAllowed);
  expect(c.imageQuizAllowed).toBe(Boolean(old.pictureAllowed&&old.primary&&old.primary.path===c.illustration.path));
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
it('reuses exactly one old approved art/caption pairs without altering their original records',()=>{
 expect(proof.exactReuseSources).toHaveLength(1);
 expect(new Set(cards.map(c=>c.illustration.path)).size).toBe(34);
 expect(cards.filter(c=>c.approval.existingArtworkReuse)).toHaveLength(1);
 for(const r of proof.exactReuseSources){
  const c=cards.find(x=>x.learningItemId===r.targetLearningItemId)!;
  expect(c.officialWordId).toBe(r.sourceCard.officialWordId);
  expect(c.illustration).toEqual(r.sourceCard.illustration);
  expect(c.illustratedMeaningZh).toBe(r.sourceCard.illustratedMeaningZh??r.sourceCard.targetMeaningZh);
  expect(c.approval.source).toBe(r.sourceDecision);
  expect(approvedCurriculumItem(r.sourceCard.learningItemId)).toEqual(r.sourceCard);
 }
});
it('authenticates the bounded resolver change and rejects unrelated changes',()=>{
 const current=beforeDecemberSixteenthNineteenthResolverSource(proof.path,text(proof.path));expect(current).toBe(proof.afterText);
 expect(beforeDecemberFourteenthFifteenthResolverSource(proof.path,current)).toBe(proof.beforeText);
 expect(()=>beforeLV4ResolverSource(proof.path,current+'\n// unrelated\n')).toThrow();
});
