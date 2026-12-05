import {beforeDecemberNextResolverSource} from '../direct/lv4Published.testSupport';
import {expect,it} from 'vitest';
import {createHash} from 'node:crypto';
import {readFileSync} from 'node:fs';
import cards from './lv4DecemberKnownApprovedCards.json';
import proof from '../../../docs/lv4-releases-20261204/december-known-approved.json';
import {approvedCurriculumItem,approvedCurriculumCards,approvedWordIllustration,approvedCurriculumIllustration,additionalCurriculumPictures} from './approvedCurriculum';
import {canUsePicturePrompt} from '../wordbeast/picturePrompt';
import {unitsFor} from './textbookCatalog';
import {beforeDecemberKnownResolverSource,beforeLV4ResolverSource} from '../direct/lv4Published.testSupport';
const text=(p:string)=>readFileSync(p,'utf8').replaceAll('\r\n','\n');
const hash=(s:string|Buffer)=>createHash('sha256').update(s).digest('hex');
it('connects exactly D154 seventeen pairs plus ten unchanged existing approvals',()=>{
 expect(cards).toEqual(proof.cards);expect(cards).toHaveLength(27);expect(proof.assets).toHaveLength(15);
 expect(new Set(cards.map(c=>c.officialWordId)).size).toBe(26);
 expect(proof.userApproval).toMatchObject({decision:'D-154',newApprovedPairs:17,existingExactReuses:10});
 expect(proof.newIds).toBe(0);expect(proof.newMotherWords).toBe(0);
 for(const c of cards){
  expect(approvedCurriculumItem(c.learningItemId)).toEqual(c);
  expect(approvedCurriculumCards(c.displayWord,c.officialWordId)).toContainEqual(c);
  expect(hash(readFileSync('public/'+c.illustration.path))).toBe(c.approval.publishedSha256);
  expect(hash(c.illustration.captionEn+'\n'+c.illustration.captionZh)).toBe(c.approval.captionSha256);
  const old=proof.runtimeBefore.find(r=>r.learningItemId===c.learningItemId)!;
  expect(canUsePicturePrompt(c.officialWordId,old.formalHeadword)).toBe(old.pictureAllowed);
  if(old.primary)expect(approvedWordIllustration(old.formalHeadword,c.officialWordId)).toEqual(old.primary);
  else if(old.pictureAllowed)expect(approvedWordIllustration(old.formalHeadword,c.officialWordId)).toBeUndefined();
  else expect(approvedWordIllustration(old.formalHeadword,c.officialWordId)).toEqual(c.illustration);
  if(c.secondaryOnGeneralCard){
   const asset=old.primary?'/'+old.primary.path+'?v=local':undefined;
   const primary=asset?approvedCurriculumIllustration(old.formalHeadword,asset):undefined;
   const extra=additionalCurriculumPictures(old.formalHeadword,c.officialWordId,asset);
   expect(JSON.stringify(primary)===JSON.stringify(c.illustration)||extra.some(x=>x.learningItemId===c.learningItemId)).toBe(true);
  }
 }
});
it('preserves all prior data, original source rows and practice memberships',()=>{
 for(const[path,sha]of Object.entries(proof.protectedSourceLfHashes))expect(hash(text(path))).toBe(sha);
 const units=unitsFor({track:'7000',publisher:'ivy',volume:'LV4'});
 for(const u of proof.practiceBaseline)expect(units.find(x=>x.unit===u.unit)!.wordIds).toEqual(u.wordIds);
});
it('retains prior default-image eligibility while excluding all newly drawn image paths',()=>{
 for(const c of cards){
  const old=proof.runtimeBefore.find(r=>r.learningItemId===c.learningItemId)!;
  expect(c.imageQuizAllowed).toBe(Boolean(old.pictureAllowed&&old.primary&&old.primary.path===c.illustration.path));
 }
 expect(cards.filter(c=>c.imageQuizAllowed)).toHaveLength(10);
 const newArt=cards.filter(c=>'sourceImageFormat'in c.approval&&c.approval.sourceImageFormat==='png');
 expect(newArt).toHaveLength(16);expect(newArt.every(c=>c.imageQuizAllowed===false)).toBe(true);
});
it('keeps rule noun and verb separate and last/final as two approved captions on one image',()=>{
 const rules=cards.filter(c=>c.displayWord==='rule');expect(rules).toHaveLength(2);
 expect(new Set(rules.map(c=>c.learningItemId)).size).toBe(2);
 expect(new Set(rules.map(c=>c.officialWordId)).size).toBe(1);
 expect(rules.map(c=>c.sensePos).sort()).toEqual(['n.','vt.']);
 const last=cards.find(c=>c.reviewId==='U05-42')!,final=cards.find(c=>c.reviewId==='U05-43')!;
 expect(last.illustration.path).toBe(final.illustration.path);
 expect(last.illustration.captionEn).not.toBe(final.illustration.captionEn);
 const bother=cards.find(c=>c.reviewId==='U10-43')!;
 expect(bother.illustration.path).toBe('wordbeast/a/W001107.webp');
 expect(bother.illustration.captionEn).toBe('A small flying insect circles her and bothers her.');
});
it('authenticates only the bounded resolver addition and rejects unrelated mutations',()=>{
 const current=beforeDecemberNextResolverSource(proof.path,text(proof.path));expect(current).toBe(proof.afterText);
 expect(beforeDecemberKnownResolverSource(proof.path,current)).toBe(proof.beforeText);
 expect(()=>beforeLV4ResolverSource(proof.path,current+'\n// unrelated\n')).toThrow();
});
