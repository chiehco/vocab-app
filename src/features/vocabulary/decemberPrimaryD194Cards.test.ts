import {expect,it} from 'vitest';
import {createHash} from 'node:crypto';
import {readFileSync} from 'node:fs';
import cards from './decemberPrimaryD194Cards.json';
import proof from '../../../docs/primary-releases-20261214/approved-D194-D195.json';
import {approvedCurriculumItem,approvedCurriculumCards,approvedWordIllustration,approvedCurriculumIllustration} from './approvedCurriculum';
import {canUsePicturePrompt} from '../wordbeast/picturePrompt';
import {expectedPracticeIds} from './primaryPractice.testSupport';
import {unitsFor} from './textbookCatalog';
import {beforePrimaryD197ResolverSource,beforePrimaryD194ResolverSource,beforeSharedU21Text} from '../direct/lv4Published.testSupport';
const text=(p:string)=>readFileSync(p,'utf8').replaceAll('\r\n','\n');
const hash=(s:string|Buffer)=>createHash('sha256').update(s).digest('hex');
it('routes only the 36 D194/D195 approved primary pairs to exact artwork and bilingual captions',()=>{
 expect(cards).toEqual(proof.cards);expect(cards).toHaveLength(36);
 expect(new Set(cards.map(c=>c.officialWordId)).size).toBe(36);
 expect(proof.userApproval.decision).toBe('D-194+D-195');
 for(const c of cards){
  expect(approvedCurriculumItem(c.learningItemId)).toEqual(c);
  expect(approvedCurriculumCards(c.displayWord,c.officialWordId)).toContainEqual(c);
  expect(approvedWordIllustration(c.displayWord,c.officialWordId)).toEqual(c.illustration);
  expect(approvedCurriculumIllustration(c.displayWord,'/vocab-app/'+c.illustration.path)).toEqual(c.illustration);
  expect(hash(readFileSync('public/'+c.illustration.path))).toBe(c.approval.publishedSha256);
  expect(hash(c.illustration.captionEn+'\n'+c.illustration.captionZh)).toBe(c.approval.captionSha256);
 }
 expect(cards.find(c=>c.sourceDisplayWord==='cart')).toBeUndefined();
});
it('keeps exact word IDs and meanings separate across shared scenery and unrelated words',()=>{
 for(const c of cards)expect(approvedCurriculumCards(c.displayWord,'W999999')).toEqual([]);
 const peaceful=cards.find(c=>c.sourceDisplayWord==='peaceful')!,view=cards.find(c=>c.sourceDisplayWord==='view')!;
 expect(peaceful.approval.rgbPixelSha256).toBe(view.approval.rgbPixelSha256);
 expect(peaceful.illustration.path).not.toBe(view.illustration.path);
 expect(peaceful.illustration.captionEn).not.toBe(view.illustration.captionEn);
});
it('checks both practice orders and keeps approved captions out of image quizzes',()=>{
 expect(proof.newImageQuizQuestions).toBe(0);expect(proof.practiceBaseline).toHaveLength(23);
 for(const c of cards){expect(c.imageQuizAllowed).toBe(false);expect(canUsePicturePrompt(c.officialWordId,c.displayWord)).toBe(false);}
 for(const u of proof.practiceBaseline)expect(unitsFor({track:'7000',publisher:'ivy',volume:u.level}).find(x=>x.unit===u.unit)!.wordIds).toEqual(expectedPracticeIds(u.level,u.unit,u.wordIds));
});
it('retains dictionary, textbook source, old artwork registrations and their captions',()=>{
 expect(proof.newAppIds).toBe(0);
 for(const[p,sha]of Object.entries(proof.protectedSourceLfHashes))expect(hash(beforeSharedU21Text(p,text(p))),p).toBe(sha);
 expect(proof.masterIntake.status).toBe('collected_in_mother');
});
it('adds only this verified registry to the previous resolver',()=>{
 const current=beforePrimaryD197ResolverSource(proof.path,text(proof.path));expect(current).toBe(proof.afterText);expect(hash(current)).toBe(proof.afterLfSha256);
 expect(beforePrimaryD194ResolverSource(proof.path,current)).toBe(proof.beforeText);
});
it('uses the D195 approved slender-leg crab revision and preserves all 35 D194 pairs',()=>{
 const crab=cards.find(c=>c.sourceDisplayWord==='crab')!;expect(crab.approval.source).toBe('D-195');
 expect(crab.illustration.captionEn).toBe('She watches a crab beside the pool.');
 expect(cards.filter(c=>c.approval.source==='D-194')).toHaveLength(35);
 expect(proof.runtimeBefore.every(r=>r.primary===null&&r.existingApprovedItem===null)).toBe(true);
});
