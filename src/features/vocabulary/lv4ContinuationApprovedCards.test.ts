import {beforeDecemberTailDataText,beforeDecemberTailPracticeIds,beforeDecemberTailResolverSource} from '../direct/lv4Published.testSupport';
import {expect,it} from 'vitest';
import {createHash} from 'node:crypto';
import {readFileSync} from 'node:fs';
import cards from './lv4ContinuationApprovedCards.json';
import proof from '../../../docs/lv4-releases-20261203/continuation-approved.json';
import {approvedCurriculumCards,approvedCurriculumItem,approvedWordIllustration,additionalCurriculumPictures} from './approvedCurriculum';
import {beforeContinuationResolverSource,beforeLV4ResolverSource} from '../direct/lv4Published.testSupport';
import {unitsFor} from './textbookCatalog';
import {canUsePicturePrompt} from '../wordbeast/picturePrompt';
const hash=(s:string|Buffer)=>createHash('sha256').update(s).digest('hex');
const text=(p:string)=>beforeDecemberTailDataText(p,readFileSync(p,'utf8').replaceAll('\r\n','\n'));

it('registers only the exact D149 seven approved image and bilingual pairs',()=>{
 expect(cards).toEqual(proof.cards);expect(cards).toHaveLength(7);expect(new Set(cards.map(c=>c.learningItemId)).size).toBe(7);
 expect(proof.userApproval).toMatchObject({decision:'D-149',reply:'全體通過',newApprovedPairs:7,existingExactReuses:0});
 expect(proof.assets).toHaveLength(7);expect(proof.newIds).toBe(0);expect(proof.newMotherWords).toBe(0);
 for(const c of cards){
  expect(approvedCurriculumItem(c.learningItemId)).toEqual(c);expect(approvedCurriculumCards(c.displayWord,c.officialWordId)).toContainEqual(c);
  expect(approvedCurriculumCards(c.displayWord,'W999999')).toEqual([]);
  expect(hash(readFileSync('public/'+c.illustration.path))).toBe(c.approval.publishedSha256);
  expect(hash(c.illustration.captionEn+'\n'+c.illustration.captionZh)).toBe(c.approval.captionSha256);
  expect(c.approval.artApproved&&c.approval.pairApproved).toBe(true);expect(c.imageQuizAllowed).toBe(false);
  const prior=proof.runtimeBefore.find(r=>r.learningItemId===c.learningItemId)! as {
   formalHeadword:string;pictureAllowed:boolean;primary:{path:string;captionEn:string;captionZh:string}|null;
  };
  expect(canUsePicturePrompt(c.officialWordId,prior.formalHeadword)).toBe(prior.pictureAllowed);
  if(prior.primary){expect(approvedWordIllustration(prior.formalHeadword,c.officialWordId)).toEqual(prior.primary);expect(additionalCurriculumPictures(prior.formalHeadword,c.officialWordId,prior.primary.path)).toContainEqual(c);}
  else if(prior.pictureAllowed){expect(approvedWordIllustration(prior.formalHeadword,c.officialWordId)).toBeUndefined();expect(additionalCurriculumPictures(prior.formalHeadword,c.officialWordId)).toContainEqual(c);}
  else expect(approvedWordIllustration(prior.formalHeadword,c.officialWordId)).toEqual(c.illustration);
 }
});

it('preserves every source file and all existing practice memberships',()=>{
 for(const [path,sha]of Object.entries(proof.protectedSourceLfHashes))expect(hash(text(path))).toBe(sha);
 const units=unitsFor({track:'7000',publisher:'ivy',volume:'LV4'});
 for(const u of proof.practiceBaseline)expect(beforeDecemberTailPracticeIds(u.unit,units.find(r=>r.unit===u.unit)!.wordIds)).toEqual(u.wordIds);
 const words=JSON.parse(text('public/data/v1/words.json'));
 for(const w of proof.formalWordsBefore)expect(words.find((r:{wordId:string})=>r.wordId===w.wordId)).toEqual(w);
});

it('authenticates only this bounded resolver addition and rejects unrelated drift',()=>{
 const current=beforeDecemberTailResolverSource(proof.path,text(proof.path));expect(current).toBe(proof.afterText);
 expect(beforeContinuationResolverSource(proof.path,current)).toBe(proof.beforeText);
 expect(()=>beforeLV4ResolverSource(proof.path,current+'\n// unapproved\n')).toThrow();
});
