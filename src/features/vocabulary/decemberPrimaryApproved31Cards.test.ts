import {expect,it} from 'vitest';
import {createHash} from 'node:crypto';
import {readFileSync} from 'node:fs';
import cards from './decemberPrimaryApproved31Cards.json';
import proof from '../../../docs/primary-releases-20261214/approved31.json';
import {approvedCurriculumItem,approvedCurriculumCards,approvedWordIllustration,approvedCurriculumIllustration} from './approvedCurriculum';
import {canUsePicturePrompt} from '../wordbeast/picturePrompt';
import {expectedPracticeIds} from './primaryPractice.testSupport';
import {unitsFor} from './textbookCatalog';
import {beforePrimaryD194ResolverSource,beforePrimaryDecember31ResolverSource,beforeSharedU21Text} from '../direct/lv4Published.testSupport';
const text=(p:string)=>readFileSync(p,'utf8').replaceAll('\r\n','\n');
const hash=(s:string|Buffer)=>createHash('sha256').update(s).digest('hex');
it('routes all 31 approved formerly blank primary words to the exact image and bilingual captions',()=>{
 expect(cards).toEqual(proof.cards);expect(cards).toHaveLength(31);
 expect(new Set(cards.map(c=>c.officialWordId)).size).toBe(31);
 expect(proof.userApproval.decision).toBe('D-190+D-191+D-192+D-193');
 for(const c of cards){
  expect(approvedCurriculumItem(c.learningItemId)).toEqual(c);
  expect(approvedCurriculumCards(c.displayWord,c.officialWordId)).toContainEqual(c);
  expect(approvedWordIllustration(c.displayWord,c.officialWordId)).toEqual(c.illustration);
  expect(approvedCurriculumIllustration(c.displayWord,'/vocab-app/'+c.illustration.path)).toEqual(c.illustration);
  expect(hash(readFileSync('public/'+c.illustration.path))).toBe(c.approval.publishedSha256);
  expect(hash(c.illustration.captionEn+'\n'+c.illustration.captionZh)).toBe(c.approval.captionSha256);
 }
});
it('resolves the existing a.m./p.m. variants without crossing their word IDs',()=>{
 for(const[id,aliases]of [['W000030',['am','a.m.','am/a.m.']],['W000659',['pm','p.m.','pm/p.m.']]]as const){
  const card=cards.find(c=>c.officialWordId===id)!;
  for(const alias of aliases){expect(approvedCurriculumCards(alias,id)).toContainEqual(card);expect(approvedCurriculumIllustration(alias,'/vocab-app/'+card.illustration.path)).toEqual(card.illustration);}
 }
 expect(approvedCurriculumCards('am','W000659')).toEqual([]);
 expect(approvedCurriculumCards('pm','W000030')).toEqual([]);
});
it('keeps picture quizzes unchanged and checks the original and current practice order',()=>{
 expect(proof.newImageQuizQuestions).toBe(0);
 for(const c of cards){expect(c.imageQuizAllowed).toBe(false);expect(canUsePicturePrompt(c.officialWordId,c.displayWord)).toBe(false);}
 for(const u of proof.practiceBaseline)expect(unitsFor({track:'7000',publisher:'ivy',volume:u.level}).find(x=>x.unit===u.unit)!.wordIds).toEqual(expectedPracticeIds(u.level,u.unit,u.wordIds));
});
it('retains source rows, dictionary data and original captions outside the new registrations',()=>{
 expect(proof.newAppIds).toBe(0);
 for(const[p,sha]of Object.entries(proof.protectedSourceLfHashes))expect(hash(beforeSharedU21Text(p,text(p))),p).toBe(sha);
 expect(proof.masterIntake.status).toBe('collected_in_mother');
});
it('adds only the approved registry and verified time aliases to the existing resolver',()=>{
 const current=beforePrimaryD194ResolverSource(proof.path,text(proof.path));expect(current).toBe(proof.afterText);expect(hash(current)).toBe(proof.afterLfSha256);
 expect(beforePrimaryDecember31ResolverSource(proof.path,current)).toBe(proof.beforeText);
});
it('uses the approved drip perspective revision and retains other 16 LV3 approvals unchanged',()=>{
 const drip=cards.find(c=>c.sourceDisplayWord==='drip')!;expect(drip.approval.source).toBe('D-193');
 expect(drip.illustration.captionEn).toBe('Water drips from the tap.');
 expect(cards.filter(c=>c.unitName.startsWith('LV3 '))).toHaveLength(17);
 expect(cards.filter(c=>c.unitName.startsWith('LV3 ')&&c.approval.source==='D-192')).toHaveLength(16);
});
