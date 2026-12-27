import {lv4ReleaseSnapshot,beforeDecemberTailDataText,beforeDecemberTailPracticeIds} from '../direct/lv4Published.testSupport';
import {expect,it} from 'vitest';
import {createHash} from 'node:crypto';
import {readFileSync} from 'node:fs';
import cards from './lv4NextPartialApprovedCards.json';
import proof from '../../../docs/lv4-releases-20261202/next-partial-approved.json';
import {approvedCurriculumCards,approvedCurriculumItem,approvedWordIllustration,additionalCurriculumPictures} from './approvedCurriculum';
import {beforeNextPartialDataText,beforeNextPartialPracticeIds,beforeContinuationResolverSource,beforeNextPartialResolverSource,beforeLV4ResolverSource} from '../direct/lv4Published.testSupport';
import {unitsFor} from './textbookCatalog';
import {canUsePicturePrompt} from '../wordbeast/picturePrompt';
import {getWordBeastAsset} from '../wordbeast/wordBeastAssets';
import {resolveWordImageClue} from '../../quiz/imageClue';
const hash=(s:string|Buffer)=>createHash('sha256').update(s).digest('hex');
const text=(path:string)=>beforeDecemberTailDataText(path,readFileSync(path,'utf8').replaceAll('\r\n','\n'));

it('publishes only D148 thirty approved pairings and two exact approved reuses',()=>{
 expect(cards).toEqual(proof.cards);expect(cards).toHaveLength(32);
 expect(new Set(cards.map(c=>c.learningItemId)).size).toBe(32);
 expect(new Set(cards.map(c=>c.officialWordId)).size).toBe(31);
 expect(proof.assets).toHaveLength(15);expect(proof.newIds).toBe(10);expect(proof.newMotherWords).toBe(0);
 expect(proof.userApproval).toMatchObject({decision:'D-148',reply:'全數通過，請繼續下一批',newApprovedPairs:30,existingExactReuses:2});
 expect(proof.mappedItems).toHaveLength(12);
 const words=JSON.parse(text('public/data/v1/words.json'));
 expect(words).toHaveLength(6100);
 for(const word of proof.newWords){expect(words.find((w:{wordId:string})=>w.wordId===word.wordId)).toEqual(word);expect(word.status).toBe('draft');expect(word.isCore).toBe(false);}
 for(const c of cards){
  expect(approvedCurriculumItem(c.learningItemId)).toEqual(c);
  expect(approvedCurriculumCards(c.displayWord,c.officialWordId)).toContainEqual(c);
  expect(approvedCurriculumCards(c.displayWord,'W999999')).toEqual([]);
  expect(hash(readFileSync('public/'+c.illustration.path))).toBe(c.approval.publishedSha256);
  expect(hash(c.illustration.captionEn+'\n'+c.illustration.captionZh)).toBe(c.approval.captionSha256);
  expect(c.approval.artApproved&&c.approval.pairApproved).toBe(true);
  expect(resolveWordImageClue(c.displayWord,'/vocab-app/'+c.illustration.path,'unrelated')?.text).toBe(approvedCurriculumCards(c.displayWord,c.officialWordId).find(row=>row.illustration.path===c.illustration.path)!.illustration.captionZh);
 }
 for(const old of proof.runtimeBefore.filter(r=>r.primary!==null)){
  expect(approvedWordIllustration(old.formalHeadword,old.wordId)).toEqual(old.primary);
  expect(canUsePicturePrompt(old.wordId,old.formalHeadword)).toBe(old.pictureAllowed);
 }
 expect(getWordBeastAsset('W006144','pamphlet')).toContain(cards.find(c=>c.displayWord==='pamphlet')!.illustration.path);
 const group=approvedCurriculumCards('congressman/congresswoman','W005189');expect(group.map(c=>c.displayWord)).toEqual(['congressman','congresswoman']);
 const image='/vocab-app/'+group[0].illustration.path;
 expect(additionalCurriculumPictures('congressman/congresswoman','W005189',image).map(c=>c.displayWord)).toEqual(['congresswoman']);
});

it('restores exact old source files while preserving all unrelated rows and fields',()=>{
 const paths=[...Object.keys(proof.files),...Object.keys(proof.protectedSourceLfHashes)];
 const snapshot=lv4ReleaseSnapshot('nextPartial',Object.fromEntries(
  paths.map(path=>[path,readFileSync(path,'utf8').replaceAll('\r\n','\n')]),
 ));
 for(const [path,spec]of Object.entries(proof.files)){
  expect(hash(snapshot[path].after)).toBe(spec.afterHash);
  expect(hash(snapshot[path].before)).toBe(spec.beforeHash);
 }
 for(const [path,sha]of Object.entries(proof.protectedSourceLfHashes)){
  expect(hash(snapshot[path].after)).toBe(sha);
  expect(snapshot[path].before).toBe(snapshot[path].after);
 }
 const pack=JSON.parse(snapshot['public/data/v1/sa-pack.json'].after);
 for(const word of proof.newWords)expect(pack.words.find((w:{wordId:string})=>w.wordId===word.wordId)).toEqual(word);
 for(const item of proof.mappedItems){const unit=JSON.parse(snapshot[item.path].after);expect(unit.learningItems.find((r:{learningItemId:string})=>r.learningItemId===item.learningItemId)).toEqual(item.after);expect(item.after.officialSenseId).toBeNull();}
 const original=JSON.parse(snapshot['public/data/v1/words.json'].before);expect(original).toHaveLength(6090);
 const altered=JSON.parse(snapshot['public/data/v1/words.json'].after);altered[0].meaningZh='unapproved';expect(()=>beforeNextPartialDataText('public/data/v1/words.json',JSON.stringify(altered,null,2)+'\n')).toThrow();
});

it('adds precisely eleven unique practice memberships without dropping existing words',()=>{
 const units=unitsFor({track:'7000',publisher:'ivy',volume:'LV4'});
 expect(proof.practiceProjection.reduce((n,u)=>n+u.addedWordIds.length,0)).toBe(11);
 for(const u of proof.practiceProjection){const ids=beforeDecemberTailPracticeIds(u.unit,units.find(row=>row.unit===u.unit)!.wordIds);expect(ids).toEqual(u.afterWordIds);expect(beforeNextPartialPracticeIds(u.unit,ids)).toEqual(u.beforeWordIds);}
});

it('rejects unrecorded practice membership and unrelated resolver edits',()=>{
 const p=proof.practiceProjection.find(row=>row.unit===2)!;
 expect(()=>beforeNextPartialPracticeIds(2,[...p.afterWordIds,'W999999'])).toThrow('unrecorded practice membership changed');
 const current=beforeContinuationResolverSource(proof.path,text(proof.path));expect(current).toBe(proof.afterText);
 expect(beforeNextPartialResolverSource(proof.path,current)).toBe(proof.beforeText);
 expect(()=>beforeLV4ResolverSource(proof.path,current+'\n// unapproved\n')).toThrow();
});
