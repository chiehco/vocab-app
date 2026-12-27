import {expect,it} from 'vitest';
import {createHash} from 'node:crypto';
import {readFileSync} from 'node:fs';
import cards from './decemberPrimaryD197Cards.json';
import proof from '../../../docs/primary-releases-20261215/approved-D197.json';
import {approvedCurriculumItem,approvedCurriculumCards,approvedWordIllustration,approvedCurriculumIllustration} from './approvedCurriculum';
import {canUsePicturePrompt} from '../wordbeast/picturePrompt';
import {expectedPracticeIds} from './primaryPractice.testSupport';
import {unitsFor} from './textbookCatalog';
import {beforePrimaryD198ResolverSource,beforePrimaryD197ResolverSource,beforeSharedU21Text} from '../direct/lv4Published.testSupport';
const text=(p:string)=>readFileSync(p,'utf8').replaceAll('\r\n','\n');
const hash=(s:string|Buffer)=>createHash('sha256').update(s).digest('hex');
it('routes exactly the 76 user-approved D197 pairs to both textbook and general cards',()=>{
 expect(cards).toEqual(proof.cards);expect(cards).toHaveLength(76);
 expect(new Set(cards.map(c=>c.officialWordId)).size).toBe(76);expect(proof.userApproval.decision).toBe('D-197');
 for(const c of cards){
  expect(approvedCurriculumItem(c.learningItemId)).toEqual(c);
  expect(approvedCurriculumCards(c.displayWord,c.officialWordId)).toContainEqual(c);
  expect(approvedWordIllustration(c.displayWord,c.officialWordId)).toEqual(c.illustration);
  expect(approvedCurriculumIllustration(c.displayWord,'/vocab-app/'+c.illustration.path)).toEqual(c.illustration);
  expect(hash(readFileSync('public/'+c.illustration.path))).toBe(c.approval.publishedSha256);
  expect(hash(c.illustration.captionEn+'\n'+c.illustration.captionZh)).toBe(c.approval.captionSha256);
 }
 expect(cards.find(c=>c.sourceDisplayWord==='passport')).toBeUndefined();
 expect(cards.find(c=>c.sourceDisplayWord==='pavement')).toBeUndefined();
 expect(cards.find(c=>c.sourceDisplayWord==='cart')).toBeDefined();
});
it('keeps shared artwork caption pairs and official word identities independent',()=>{
 for(const c of cards)expect(approvedCurriculumCards(c.displayWord,'W999999')).toEqual([]);
 for(const [left,right] of [['cafeteria','buffet'],['robe','collar'],['circus','clown']]){
  const a=cards.find(c=>c.sourceDisplayWord===left)!,b=cards.find(c=>c.sourceDisplayWord===right)!;
  expect(a.approval.rgbPixelSha256).toBe(b.approval.rgbPixelSha256);
  expect(a.illustration.path).not.toBe(b.illustration.path);expect(a.illustration.captionEn).not.toBe(b.illustration.captionEn);
 }
});
it('checks D197 and current practice order and excludes these captions from picture-answer quizzes',()=>{
 expect(proof.newImageQuizQuestions).toBe(0);expect(proof.practiceBaseline).toHaveLength(14);
 for(const c of cards){expect(c.imageQuizAllowed).toBe(false);expect(canUsePicturePrompt(c.officialWordId,c.displayWord)).toBe(false);}
 for(const u of proof.practiceBaseline){
  const expected=expectedPracticeIds(u.level,u.unit,u.wordIds);
  const current=unitsFor({track:'7000',publisher:'ivy',volume:u.level}).find(x=>x.unit===u.unit)!;
  expect(current.wordIds,u.level+' U'+u.unit).toEqual(expected);
 }
});
it('retains the source textbooks, dictionary, previous registrations and captions',()=>{
 expect(proof.newAppIds).toBe(0);expect(proof.masterIntake.status).toBe('no_new_headwords');
 for(const [p,sha]of Object.entries(proof.protectedSourceLfHashes))expect(hash(beforeSharedU21Text(p,text(p))),p).toBe(sha);
});
it('authenticates the exact predecessor resolver and previously blank primary defaults',()=>{
 const current=beforePrimaryD198ResolverSource(proof.path,text(proof.path));expect(current).toBe(proof.afterText);expect(hash(current)).toBe(proof.afterLfSha256);
 expect(beforePrimaryD197ResolverSource(proof.path,current)).toBe(proof.beforeText);
 expect(proof.runtimeBefore).toHaveLength(76);expect(proof.runtimeBefore.every(r=>r.primary===null&&r.existingApprovedItem===null)).toBe(true);
});
it('publishes reproducible approval hashes without local private file paths',()=>{
 expect(JSON.stringify(proof)).not.toMatch(/(?<![A-Za-z0-9])[A-Za-z]:[\\/]/);
 expect(proof.userApproval.leafSources).toHaveLength(4);expect(proof.newNativeArtworks).toBe(44);
 expect(proof.existingApprovedArtNewPairs).toBe(29);expect(proof.excludedPendingWords).toEqual(['passport','pavement']);
});
