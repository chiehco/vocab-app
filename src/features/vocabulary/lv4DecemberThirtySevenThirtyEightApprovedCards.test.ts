import {expect,it} from 'vitest';
import {createHash} from 'node:crypto';
import {readFileSync} from 'node:fs';
import cards from './lv4DecemberThirtySevenThirtyEightApprovedCards.json';
import proof from '../../../docs/lv4-releases-20261212/december-thirtyseven-thirtyeight-approved.json';
import {approvedCurriculumItem,approvedCurriculumCards,approvedWordIllustration,additionalCurriculumPictures,approvedCurriculumIllustration} from './approvedCurriculum';
import {canUsePicturePrompt} from '../wordbeast/picturePrompt';
import {unitsFor} from './textbookCatalog';
import {beforeDecemberExistingExactResolverSource,beforeDecemberThirtySevenThirtyEightResolverSource,beforeLV4ResolverSource} from '../direct/lv4Published.testSupport';
const text=(p:string)=>readFileSync(p,'utf8').replaceAll('\r\n','\n');
const hash=(s:string|Buffer)=>createHash('sha256').update(s).digest('hex');
it('exposes exactly 35 D183_D184_Exact15 approved pairs in both card registries',()=>{
 expect(cards).toEqual(proof.cards);expect(cards).toHaveLength(35);expect(proof.assets).toHaveLength(20);
 expect(new Set(cards.map(c=>c.officialWordId)).size).toBe(35);
 expect(proof.userApproval).toMatchObject({decision:'D-183+D-184+prior-exact-approvals',newApprovedPairs:20,existingExactReuses:15,existingArtworkNewPairs:5});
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
it('preserves exact reuse and isolates reused artwork caption routes',()=>{
 expect(proof.exactReuseSources).toHaveLength(15);
 expect(new Set(cards.map(c=>c.illustration.path)).size).toBe(35);
 expect(cards.filter(c=>c.approval.existingArtworkReuse)).toHaveLength(20);
});
it('authenticates the bounded resolver change and rejects unrelated changes',()=>{
 const current=beforeDecemberExistingExactResolverSource(proof.path,text(proof.path));expect(current).toBe(proof.afterText);
 expect(beforeDecemberThirtySevenThirtyEightResolverSource(proof.path,current)).toBe(proof.beforeText);
 expect(()=>beforeLV4ResolverSource(proof.path,current+'\n// unrelated\n')).toThrow();
});

it('keeps each new caption on its own URL while preserving previous default routes',()=>{
 for(const c of cards){
  expect(approvedCurriculumIllustration(c.displayWord,'/'+c.illustration.path+'?v=route-check')).toEqual(c.illustration);
  const old=proof.runtimeBefore.find(r=>r.learningItemId===c.learningItemId)!.primary;
  if(old&&old.path!==c.illustration.path)expect(approvedCurriculumIllustration(c.displayWord,'/'+old.path+'?v=route-check')).not.toEqual(c.illustration);
 }
});
